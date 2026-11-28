const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../helpers/response.helper');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const userData = await authService.loginUser(email, password);

    req.session.userId = userData.id;
    req.session.role = userData.role;

    req.session.save((err) => {
      if (err) {
        return next(err);
      }

      return sendSuccess(res, {
        message: 'Login berhasil.',
        data: userData,
      });
    });
  } catch (error) {
    return next(error);
  }
};

const logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }

    res.clearCookie('simestra.sid');
    return sendSuccess(res, {
      message: 'Logout berhasil.',
    });
  });
};

const me = async (req, res, next) => {
  try {
    const profile = await authService.getCurrentUserProfile(req.user.id);
    return sendSuccess(res, {
      message: 'Profil pengguna berhasil diambil.',
      data: profile,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  login,
  logout,
  me,
};