
const express = require('express');

const http = require('http');

const { Server } = require('socket.io');

const app = express();

const server = http.createServer(app);

const io = new Server(server);


app.use(express.static('public'));

let jugadores = [];

let jugadas = {};

io.on('connection', (socket) => {

  console.log('Usuario conectado:', socket.id);

  socket.emit('usuarios:conteo', io.engine.clientsCount);


  socket.on('chat:mensaje', (data) => {

    io.emit('chat:mensaje', {
      usuario: data.usuario,
      mensaje: data.mensaje
    });

  });


  socket.on('juego:unirse', (nombre) => {

    if (jugadores.length >= 2) {

      socket.emit(
        'juego:error',
        'La sala ya tiene 2 jugadores'
      );

      return;
    }

    jugadores.push({
      id: socket.id,
      nombre
    });

    io.emit('juego:jugadores', jugadores);

  });

  socket.on('juego:jugada', (data) => {

    jugadas[socket.id] = data.jugada;

    io.emit('chat:mensaje', {
      usuario: '🎮 SISTEMA',
      mensaje: `${data.nombre} ya eligió su jugada`
    });

    if (Object.keys(jugadas).length === 2) {

      const jugador1 = jugadores[0];

      const jugador2 = jugadores[1];

      const jugada1 = jugadas[jugador1.id];

      const jugada2 = jugadas[jugador2.id];

      let resultado = '';



      if (jugada1 === jugada2) {

        resultado =
          `🤝 Empate. Ambos eligieron ${jugada1}`;

      }


      else if (

        (jugada1 === 'piedra' &&
         jugada2 === 'tijeras')

        ||

        (jugada1 === 'papel' &&
         jugada2 === 'piedra')

        ||

        (jugada1 === 'tijeras' &&
         jugada2 === 'papel')

      ) {

        resultado =
          `🏆 ${jugador1.nombre} ganó!
${jugada1} vence a ${jugada2}`;

      }


      else {

        resultado =
          `🏆 ${jugador2.nombre} ganó!
${jugada2} vence a ${jugada1}`;

      }

      io.emit('juego:resultado', {

        jugador1: jugador1.nombre,

        jugador2: jugador2.nombre,

        jugada1,

        jugada2,

        resultado

      });

      jugadas = {};

    }

  });

  socket.on('disconnect', () => {

    jugadores =
      jugadores.filter(
        j => j.id !== socket.id
      );

    delete jugadas[socket.id];

    io.emit(
      'usuarios:conteo',
      io.engine.clientsCount
    );

    io.emit(
      'juego:jugadores',
      jugadores
    );

  });

});

const PORT = 3002;

server.listen(PORT, () => {

  console.log(
    `Servidor corriendo en http://localhost:${PORT}`
  );

});

