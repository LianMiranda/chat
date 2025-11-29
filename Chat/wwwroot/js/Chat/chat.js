$(function () {
    const user = sessionStorage.getItem("user");
    const room = sessionStorage.getItem("room_name")

    if (!user || !room) {
        window.location.href = "/Home/Login";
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

    connection.start().then(function () {
        connection.invoke("EnterTheRoom", room, user).catch(function (err) {
            return console.error(err.toString())
        });
    }).catch(function (err) {
        return console.error(err.toString())
    })
})