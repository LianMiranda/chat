using Chat.Data;
using Chat.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Chat.Hubs;

public class ChatHub : Hub
{
    private static readonly Dictionary<string, Dictionary<string, string>> Rooms = new();
    private readonly AppDbContext _context;
    
    public ChatHub(AppDbContext context)
    {
        _context = context;
    }

    public async Task EnterTheRoom(string room, string user)
    {
        if (!Rooms.ContainsKey(room))
        {
            Rooms[room] = new Dictionary<string, string>();
        }

        Rooms[room][Context.ConnectionId] = user;

        await Groups.AddToGroupAsync(Context.ConnectionId, room);

        var history = await _context!.Messages
            .Where(m => m.Room == room)
            .OrderByDescending(m => m.SentOn)
            .Take(50)
            .OrderBy(m => m.SentOn)
            .ToListAsync();
        
        foreach (var msg in history)
        {
            await Clients.All.SendAsync("ReceiveMessage",
                msg.User,
                msg.Content,
                msg.SentOn.ToString("dd/MM/yyyy"));
        }
        
        await Clients.OthersInGroup(room).SendAsync("SystemMessage", $"{user} entrou no sistema");
    }

    public async Task LeaveTheRoom(string room, string user)
    {
        try
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, room);

            await Clients.OthersInGroup(room).SendAsync("SystemMessage",
                $"{user} saiu da sala.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Erro ao sair da sala: {ex.Message}");
        }
    }

    public async Task SendMessage(string room, string user, string content)
    {
        var chatMessage = new Message(user, content, room);

        _context!.Messages.Add(chatMessage);
        await _context.SaveChangesAsync();

        await Clients.Group(room).SendAsync("ReceiveMessage",
            chatMessage.User,
            chatMessage.Content,
            chatMessage.SentOn.ToString("dd/MM/yyyy")
        );
    }
}