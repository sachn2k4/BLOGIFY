const JWT = require("jsonwebtoken");

const secret ="$uperMan@123";

function createTokenForUser(user){
    const payload={
        id:user._id,
        email:user.email,
        profileImageUrl:user.profilePicture,
        role:user.role
    };
    const token =JWT.sign(payload,secret,{expiresIn:'1h'});
    return token;
}
function validationToken(token){
    const payload =JWT.verify(token,secret);
    return payload;
}
module.exports={createTokenForUser,validationToken};
    
