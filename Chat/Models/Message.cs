namespace Chat.Models;

public class Message
{
    public Message(int id, string user, string content, string room, DateTime sentOn)
    {
        Id = id;
        User = user;
        Content = content;
        Room = room;
        SentOn = sentOn;
    }

    public int Id { get; private set; }
    public string User { get; private set; }
    public string Content { get; private set; }
    public string Room { get; private set; }
    public DateTime SentOn { get; private set; }
}