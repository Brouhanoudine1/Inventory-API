const authorizeRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Accès refusé : permissions insuffisantes."
            });
        }

        next();
    };
};

export default authorizeRole;