import React from 'react';

const QuizCard = ({ 
  question, 
  questionIndex, 
  totalQuestions, 
  answered, 
  correct, 
  selectedOption, 
  onPick 
}) => {
  const handleOptionClick = (optIdx) => {
    if (answered) return; // Locked once answered
    const isCorrect = optIdx === question.correctIndex;
    onPick(questionIndex, optIdx, isCorrect);
  };

  return (
    <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 mb-4">
      {/* Question Number Badge */}
      <span className="inline-block text-[10px] font-bold text-biosafe-green bg-biosafe-green-light px-2.5 py-0.5 rounded-full mb-3">
        Question {questionIndex + 1} of {totalQuestions}
      </span>

      {/* Question Text */}
      <h4 className="text-sm md:text-base font-bold text-biosafe-text leading-snug mb-4">
        {question.text}
      </h4>

      {/* Options List */}
      <div className="space-y-2">
        {question.options.map((opt, optIdx) => {
          let optionClass = 'border-biosafe-border hover:border-biosafe-green hover:bg-biosafe-green-light/10';
          let dotClass = 'border-biosafe-border';
          let dotInnerClass = 'hidden';

          const isOptionSelected = selectedOption === optIdx;
          const isCorrectOption = optIdx === question.correctIndex;

          if (answered) {
            if (isCorrectOption) {
              optionClass = 'border-2 border-biosafe-green bg-biosafe-green-light/40 pointer-events-none';
              dotClass = 'border-biosafe-green bg-biosafe-green';
              dotInnerClass = 'block';
            } else if (isOptionSelected) {
              optionClass = 'border-2 border-biosafe-red bg-biosafe-red-light pointer-events-none';
              dotClass = 'border-biosafe-red bg-biosafe-red';
              dotInnerClass = 'block';
            } else {
              optionClass = 'border-biosafe-border opacity-60 pointer-events-none';
            }
          }

          return (
            <div
              key={optIdx}
              onClick={() => handleOptionClick(optIdx)}
              className={`flex items-center gap-3 p-3 border rounded-biosafe-sm cursor-pointer transition-all duration-150 ${optionClass}`}
            >
              {/* Option Circular Indicator */}
              <div className={`w-4 h-4 rounded-full border-1.5 flex items-center justify-center shrink-0 ${dotClass}`}>
                <div className={`w-1.5 h-1.5 bg-white rounded-full ${dotInnerClass}`}></div>
              </div>
              
              {/* Option Text */}
              <span className="text-xs md:text-sm text-biosafe-text">
                {opt}
              </span>
            </div>
          );
        })}
      </div>

      {/* Explanation Feedback Block */}
      {answered && (
        <div className={`mt-3 p-3 rounded-biosafe-sm text-xs font-semibold border ${
          correct 
            ? 'bg-biosafe-green-light text-biosafe-green-dark border-green-200' 
            : 'bg-biosafe-red-light text-biosafe-red border-red-200'
        }`}>
          {correct ? '✓ Correct! ' : '✗ Incorrect — '}
          <span className="font-normal">{question.explanation}</span>
        </div>
      )}
    </div>
  );
};

export default QuizCard;
