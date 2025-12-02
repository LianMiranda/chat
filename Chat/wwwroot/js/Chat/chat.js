$(function () {
    const user = sessionStorage.getItem("user");
    const room = sessionStorage.getItem("room_name")

    if (!user || !room) {
        window.location.href = "/Home/Login";
    }

    const isNewSession = sessionStorage.getItem('isNewSession');

    if (isNewSession === 'true') {
        // verifica se a conexão está pronta, se tiver: é um reload - limpar e redirecionar
        if (connection && connection.state === signalR.HubConnectionState.Connected) {
            connection.invoke("LeaveTheRoom", room, user).then(() => {
                sessionStorage.clear();
                window.location.href = "/Home/Login";
            }).catch(err => console.error("Erro ao sair no reload:", err));
        } else {
            sessionStorage.clear();
            window.location.href = "/Home/Login";
        }
        return; 
    }
    
    var connection = new signalR.HubConnectionBuilder().withUrl("/chat").build();

    connection.on("SystemMessage", function (message) {
        debugger;
        const messageArea = document.getElementById("messagesArea");

        const msgSystem = document.createElement("div");
        msgSystem.classList.add("system-message");
        msgSystem.textContent = `[Sistema]: ${message}`;

        messageArea.appendChild(msgSystem);
        messageArea.scrollTop = messageArea.scrollHeight;
    });

    //Recebendo mensagem
    connection.on("ReceiveMessage", function (username, content, sentOn) {
        const messageArea = document.getElementById("messagesArea");
        const msgContainer = document.createElement("div");
        msgContainer.classList.add("message");

        if (username === user) {
            msgContainer.classList.add("self");
        } else {
            msgContainer.classList.add("other");
        }

        msgContainer.innerHTML = `
            <h4 class="message-user"><strong>${username}</strong></h4>
            <p class="message-content">${content}</p>
            <p class="message-time">${sentOn}</p>
        `;

        messageArea.appendChild(msgContainer);
        messageArea.scrollTop = messageArea.scrollHeight;
    });

    connection.start().then(function () {
        connection.invoke("EnterTheRoom", room, user).catch(function (err) {
            return console.error(err.toString())
        });

        sessionStorage.setItem("isNewSession", "true");
    }).catch(function (err) {
        return console.error(err.toString())
    })

    //Função de envio de mensagem
    function sendMessage() {
        const message = document.getElementById("message");
        const content = message.value.trim();

        if (!content) {
            alert("Digite uma mensagem antes de enviar!");
            return;
        }

        //Invoca o send message do ChatHub
        connection.invoke("SendMessage", room, user, content)
            .then(function () {
                message.value = "";
                message.focus();
            })
            .catch(function (err) {
                console.error("Erro ao enviar mensagem:", err.toString());
                alert("Erro ao enviar mensagem. Tente novamente.");
            });
    }

    //EVENTOS DE BOTAO
    document.getElementById("send").addEventListener("click", function () {
        sendMessage();
    });
    
    // Botão de sair
    document.getElementById("exit").addEventListener("click", function () {
        connection.invoke("LeaveTheRoom", room, user)
            .then(() => {
                sessionStorage.clear();
                window.location.href = "/Home/Login";
            })
            .catch(err => console.error(err));
    });
});
