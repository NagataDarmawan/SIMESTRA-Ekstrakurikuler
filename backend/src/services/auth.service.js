const bcrypt = require('bcrypt');
const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');

const loginUser = async (email, password) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      assignments: {
        include: {
          ekstrakurikuler: {
            select: {
              id: true,
              nama: true,
              status: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    const error = new Error('Email atau password salah.');
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error(MESSAGES.ACCOUNT_INACTIVE);
    error.statusCode = 403;
    throw error;
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    const error = new Error('Email atau password salah.');
    error.statusCode = 401;
    throw error;
  }

  const assignedEkskul =
    user.role === ROLES.PENGELOLA && user.assignments
      ? [user.assignments.ekstrakurikuler]
      : [];

  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    assigned_ekskul: assignedEkskul,
  };
};

const getCurrentUserProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      assignments: {
        include: {
          ekstrakurikuler: {
            select: {
              id: true,
              nama: true,
              status: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    const error = new Error(MESSAGES.NOT_FOUND);
    error.statusCode = 404;
    throw error;
  }

  const assignedEkskul =
    user.role === ROLES.PENGELOLA && user.assignments
      ? [user.assignments.ekstrakurikuler]
      : [];

  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    assigned_ekskul: assignedEkskul,
  };
};

module.exports = {
  loginUser,
  getCurrentUserProfile,
};