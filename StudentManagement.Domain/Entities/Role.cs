using StudentManagement.Domain.Enums;

namespace StudentManagement.Domain.Entities;

public class Role
{
    public UserRole Id { get; set;}
    public string Name { get; set;} = string.Empty;
    public ICollection<User> Users { get; set; } = new List<User>();
}