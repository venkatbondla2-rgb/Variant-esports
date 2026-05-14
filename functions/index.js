const {onDocumentCreated} = require("firebase-functions/v2/firestore");
const {initializeApp} = require("firebase-admin/app");
const {getFirestore, FieldValue} = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

/**
 * Handles the referral bonus when a new user signs up.
 */
exports.handleReferral = onDocumentCreated("users/{userId}", async (event) => {
  const snap = event.data;
  if (!snap) {
    console.log("No data associated with the event for handleReferral.");
    return;
  }
  const newUser = snap.data();
  const newUserUid = event.params.userId;

  const referralCode = newUser.appliedReferralCode;
  if (!referralCode) {
    console.log(`User ${newUserUid} signed up without a referral code.`);
    return null;
  }

  const referrerQuery = await db.collection("users")
      .where("referralCode", "==", referralCode)
      .limit(1)
      .get();

  if (referrerQuery.empty) {
    console.log(`Referral code ${referralCode} is not valid.`);
    return null;
  }

  const referrerDoc = referrerQuery.docs[0];
  const referrerUid = referrerDoc.id;

  if (referrerUid === newUserUid) {
    console.log(`User ${newUserUid} tried to refer themselves.`);
    return null;
  }

  const bonusAmount = 20; // You can change this bonus amount
  const batch = db.batch();

  // Give bonus to the new user (referee)
  const newUserDocRef = db.collection("users").doc(newUserUid);
  batch.update(newUserDocRef, {coins: FieldValue.increment(bonusAmount)});
  const refereeTransactionRef = newUserDocRef.collection("transactions").doc();
  batch.set(refereeTransactionRef, {
    type: "Referral Signup Bonus",
    amount: bonusAmount,
    timestamp: FieldValue.serverTimestamp(),
  });

  // Give bonus to the existing user (referrer)
  const referrerDocRef = referrerDoc.ref;
  batch.update(referrerDocRef, {coins: FieldValue.increment(bonusAmount)});
  const referrerTransactionRef = referrerDocRef.collection("transactions").doc();
  batch.set(referrerTransactionRef, {
    type: "Successful Referral Bonus",
    amount: bonusAmount,
    from: newUser.name || newUser.email,
    timestamp: FieldValue.serverTimestamp(),
  });

  await batch.commit();
  console.log(`Successfully processed referral for ${newUserUid} from ${referrerUid}.`);
  return null;
});


/**
 * Handles tournament registration requests from the client-side.
 */
exports.handleTournamentRegistration = onDocumentCreated("tournamentRegistrationRequests/{requestId}", async (event) => {
  const snap = event.data;
  if (!snap) {
    console.log("No data associated with the event for handleTournamentRegistration.");
    return;
  }
  const maxTeams = tournamentDoc.data().maxTeams;
  if (maxTeams) {
          const regsQuery = db.collection("team_registrations").where("tournamentId", "==", tournamentId);
          const regsSnapshot = await transaction.get(regsQuery);
          if (regsSnapshot.size >= maxTeams) {
              throw new Error("Registration failed: The tournament is already full.");
          }
      }
  const requestData = snap.data();
  const {tournamentId, tournamentName, participants, leaderId, entryFee} = requestData;

  try {
    await db.runTransaction(async (transaction) => {
      const playerRefs = participants.map((pId) => db.doc(`users/${pId}`));
      const playerDocs = await transaction.getAll(...playerRefs);

      // 1. Check if all players have enough coins
      for (const playerDoc of playerDocs) {
        if (!playerDoc.exists) {
          throw new Error(`Player with ID ${playerDoc.id} not found.`);
        }
        const playerData = playerDoc.data();
        if ((playerData.coins || 0) < entryFee) {
          throw new Error(`"${playerData.name}" does not have enough coins.`);
        }
      }

      // 2. If all checks pass, deduct coins and create transactions
      playerDocs.forEach((playerDoc) => {
        transaction.update(playerDoc.ref, {
          coins: FieldValue.increment(-entryFee),
        });
        const transactionRef = playerDoc.ref.collection("transactions").doc();
        transaction.set(transactionRef, {
          type: `Entry Fee: ${tournamentName}`,
          amount: -entryFee,
          timestamp: FieldValue.serverTimestamp(),
        });
      });

      // 3. Add the official team registration
      const registrationRef = db.doc(`team_registrations/${leaderId}_${tournamentId}`);
      transaction.set(registrationRef, {
        tournamentId,
        teamName: requestData.teamName,
        leaderId,
        members: participants.filter((p) => p !== leaderId),
        registeredAt: FieldValue.serverTimestamp(),
      });

      // 4. --- THIS IS THE NEW PART ---
      // Add all participants to the tournament's community document
      const communityRef = db.doc(`communities/${tournamentId}`);
      transaction.set(communityRef, {
          members: FieldValue.arrayUnion(...participants),
      }, { merge: true });
      
      // 5. Delete the request document since it's been processed
      transaction.delete(snap.ref);
    });
    console.log(`Successfully processed registration for tournament ${tournamentId} and updated community.`);
  } catch (error) {
    console.error("Tournament registration transaction failed:", error);
    // Here you could add logic to notify the user of the failure if desired
  }
  return null;
});