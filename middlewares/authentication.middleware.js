import jwt from 'jsonwebtoken';

export const auth = function (req, res, next) {
    try {
        const tokenHeader = req.headers['authorization'];
        if (!tokenHeader) {
            console.log('1');
            return next();
        };
        if (!(tokenHeader.startsWith('Bearer'))) {
            return res.status(400).json({ error: "Authorisation token must start with Bearer" });
        };
        const token = tokenHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        console.log('2');
        return next();
    }
    catch (err) {
        console.log(err);
        console.log('3');

        next();

    };
};

export const ensureAuthenticated = function (req, res, next) {
    if (!req.user) {
        return res
            .status(401)
            .json({ error: "You are not logged in !" });
    }
    next();
}

export const restrictToRole = function (role) {
    return function (req, res, next) {
        if (req.user.role !== role) {
            return res
                .status(403)
                .json({ error: "You are not authorised to access this!" });
        }
        return next();

    }
}