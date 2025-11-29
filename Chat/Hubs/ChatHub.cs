using Microsoft.AspNetCore.SignalR;

namespace Chat.Hubs;

public class ChatHub : Hub
{

    private static readonly Dictionary<string, Dictionary<string, string>> Rooms = new();
    
    public async Task EnterTheRoom(string room, string user)
    {
        if (!Rooms.ContainsKey(room))
        {
            Rooms[room] = new Dictionary<string, string>();
        }

        Rooms[room][Context.ConnectionId] = user;

        await Groups.AddToGroupAsync(Context.ConnectionId, room);
        await Clients.OthersInGroup(room).SendAsync("SystemMessage", $"{user} entrou no sistema");
    }
}