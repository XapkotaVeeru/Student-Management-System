using StudentManagement.Domain.Enums;

namespace StudentManagement.Domain.Constants;

public class RoleNames
{
    public const string Admin = nameof(UserRole.Admin);
    public const string Student = nameof(UserRole.Student);
    public const string Teacher = nameof(UserRole.Teacher);
    
    public const string AdminOrTeacher = Admin + "," + Teacher;
    public const string StudentOrTeacher = Student + "," + Teacher;
    public const  string AdminOrStudent = Admin + "," + Student;
    public const string Any = Teacher + "," + Student + "," + Admin;

}