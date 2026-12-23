
import authService from "../services/AuthService.js";

const register = async (req, res, next) => {
    try {
        const result = await authService.register(req.body);

        return res.status(201).json(result);
    } catch (error) {
         next(error);
    }
};

const verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        const result = await authService.verifyOTP(email, otp);

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const result = await authService.login(req.body);

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};
const resendOTP = async (req, res, next) => {
    try {
        const { email } = req.body;

        const result = await authService.resendOTP(email);

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const authController = {
    register,
    verifyOTP,
    login,
    resendOTP
};

export default authController;
