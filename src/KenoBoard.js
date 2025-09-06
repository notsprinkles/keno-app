import React from 'react';

const KenoBoard = ({ selected, drawn, revealed, onToggle }) => {
  const numbers = Array.from({ length: 80 }, (_, i) => i + 1);

  return (
    <div className="board">
      {numbers.map((number) => {
        const isSelected = selected.includes(number);
        const isRevealed = revealed.includes(number);
        const isHit = isSelected && isRevealed;

        let className = 'number';
        if (isHit) {
          className += ' hit';
        } else if (isRevealed) {
          className += ' revealed';
        } else if (isSelected) {
          className += ' selected';
        }

        return (
          <div
            key={number}
            className={className}
            onClick={() => onToggle(number)}
          >
            {number}
          </div>
        );
      })}
    </div>
  );
};

export default KenoBoard;
