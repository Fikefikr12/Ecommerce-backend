// const admin = require("../config/firebaseAdmin");

// const verifyFirebaseToken = async (req, res, next) => {
//   try {
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({
//         success: false,
//         message: "No token provided",
//       });
//     }

//     const token = authHeader.split(" ")[1];

//     // verify firebase token
//     const decodedToken = await admin.auth().verifyIdToken(token);

//     // attach user info
//     req.user = decodedToken;
//     console.log("Authorization:", req.headers.authorization);

//     next();
//   } catch (error) {
//     console.log(error);

//     res.status(401).json({
//       success: false,
//       message: "Invalid token",
//     });
//   }
// };

// module.exports = verifyFirebaseToken;

const admin = require("../config/firebaseAdmin");

const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    const decodedToken = await admin.auth().verifyIdToken(token);

    if (!decodedToken.uid) {
      return res.status(401).json({
        success: false,
        message: "Invalid Firebase token",
      });
    }

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || "",
    };

    return next();
  } catch (error) {
    console.error("Firebase Auth Error:", error);

    return res.status(401).json({
      success: false,
      message: "Unauthorized - Invalid or expired token",
    });
  }
};

module.exports = verifyFirebaseToken;
