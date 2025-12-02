document.getElementById("enterTheRoom").onclick = function () 
{
    const user = document.getElementById("user").value;    
    const roomName = document.getElementById("room_name").value;

    sessionStorage.setItem("user", user.trim())
    sessionStorage.setItem("room_name", roomName)
    
    window.location.href = "/Home/Index"
}