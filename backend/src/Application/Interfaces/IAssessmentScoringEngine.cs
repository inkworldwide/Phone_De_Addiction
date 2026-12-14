using PhoneDeAddiction.Application.DTOs;
using PhoneDeAddiction.Domain.Entities;

namespace PhoneDeAddiction.Application.Interfaces;

public interface IAssessmentScoringEngine
{
    AssessmentResultDto CalculateResult(AssessmentVersion version, List<QuestionAnswerDto> answers, string? declaredGender);
}
