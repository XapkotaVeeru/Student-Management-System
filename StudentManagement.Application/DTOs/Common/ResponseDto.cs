using System.Text.Json.Serialization;

namespace StudentManagement.Application.DTOs.Common;

public class ResponseDto<T>
{
    public bool Status { get; set; }
    public string Message { get; set; } = string.Empty;
    public T?  Data { get; set; }
    
    [JsonIgnore]
    public ResponseErrorType ErrorType { get; set; } = ResponseErrorType.None;
}