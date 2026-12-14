using PhoneDeAddiction.Domain.Entities;

namespace PhoneDeAddiction.Application.Interfaces;

public interface IJwtTokenGenerator
{
    string GenerateToken(User user, IEnumerable<string> roles);
}
