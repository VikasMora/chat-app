import jwt from 'jsonwebtoken';

export function initSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No token'));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.sub;
      next();
    } catch {
      next(new Error('Bad token'));
    }
  });

  io.on('connection', socket => {
    // rooms per user for direct events
    socket.join(socket.userId);
    socket.on('conversation:join', convoId => socket.join(convoId));
    socket.on('conversation:leave', convoId => socket.leave(convoId));
    socket.on('typing', convoId => {
      socket.to(convoId).emit('typing', { userId: socket.userId, convoId });
    });
    socket.on('disconnect', () => {});
  });
}