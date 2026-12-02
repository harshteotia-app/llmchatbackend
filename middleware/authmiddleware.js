import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {

    try {

        // Get Token From Cookie

        const token = req.cookies.token;


        if (!token) {

            return res.status(401).json({

                success: false,

                message: "Unauthorized. Please login first"

            });

        }


        // Verify Token

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        // Attach User ID To Request

        req.user = {
            id: decoded.id
        };


        // Move To Next Function

        next();


    } catch (error) {

        return res.status(401).json({

            success: false,

            message: "Invalid or expired token"

        });

    }

};


export default authMiddleware;