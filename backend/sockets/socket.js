let io;
let motoboys = [];

module.exports = {
    init: (server) => {
        io = require('socket.io')(server, {
            cors: { origin: "*" }
        });

        io.on('connection', (socket) => {

            // motoboy entra online
            socket.on('online', (data) => {
                motoboys.push({
                    id: data.id,
                    lat: data.lat,
                    lng: data.lng,
                    socket: socket.id
                });
            });

            // atualiza localização
            socket.on('localizacao', (data) => {
                const moto = motoboys.find(m => m.id === data.id);
                if (moto) {
                    moto.lat = data.lat;
                    moto.lng = data.lng;
                }

                io.emit('motoboy_localizacao', data);
            });

            // novo pedido → escolher motoboy
            socket.on('novo_pedido', (pedido) => {

                if (motoboys.length === 0) return;

                let escolhido = motoboys[0];
                let menorDist = 999999;

                motoboys.forEach(m => {
                    const dist = Math.sqrt(
                        Math.pow(m.lat - pedido.latitude, 2) +
                        Math.pow(m.lng - pedido.longitude, 2)
                    );

                    if (dist < menorDist) {
                        menorDist = dist;
                        escolhido = m;
                    }
                });

                io.to(escolhido.socket).emit('novo_pedido_motoboy', pedido);
            });

            socket.on('disconnect', () => {
                motoboys = motoboys.filter(m => m.socket !== socket.id);
            });

        });
    },

    getIo: () => io
};