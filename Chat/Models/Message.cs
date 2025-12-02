namespace Chat.Models;

public class Message
{
    public Message(string user, string content, string room)
    {
        User = user;
        Content = content;
        Room = room;
        SentOn = DateTime.Now;
    }

    public int Id { get; private set; }
    public string User { get; private set; }
    public string Content { get; private set; }
    public string Room { get; private set; }
    public DateTime SentOn { get; private set; }
}