/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

interface ContentDisplayProps {
  content: string;
  isLoading: boolean;
  onWordClick: (word: string) => void;
  highlightQuery: string;
}

const Highlight: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight.trim()) {
    return <>{text}</>;
  }
  // Use a capturing group to keep the delimiter in the resulting array
  const regex = new RegExp(`(${highlight})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        // Check if the part case-insensitively matches the highlight term
        part.toLowerCase() === highlight.toLowerCase() ? (
          <mark key={i}>{part}</mark>
        ) : (
          part
        )
      )}
    </>
  );
};


const InteractiveContent: React.FC<{
  content: string;
  onWordClick: (word: string) => void;
  highlightQuery: string;
}> = ({ content, onWordClick, highlightQuery }) => {
  const words = content.split(/(\s+)/).filter(Boolean);

  return (
    <p style={{ margin: 0 }}>
      {words.map((word, index) => {
        if (/\S/.test(word)) {
          const cleanWord = word.replace(/[.,!?;:()"']/g, '');
          if (cleanWord) {
            return (
              <button
                key={index}
                onClick={() => onWordClick(cleanWord)}
                className="interactive-word"
                aria-label={`Узнать больше о ${cleanWord}`}
              >
                <Highlight text={word} highlight={highlightQuery} />
              </button>
            );
          }
        }
        return <span key={index}>{word}</span>;
      })}
    </p>
  );
};

const StreamingContent: React.FC<{ content: string }> = ({ content }) => (
  <p style={{ margin: 0 }}>
    {content}
    <span className="blinking-cursor">|</span>
  </p>
);

const ContentDisplay: React.FC<ContentDisplayProps> = ({ content, isLoading, onWordClick, highlightQuery }) => {
  if (isLoading) {
    return <StreamingContent content={content} />;
  }
  
  if (content) {
    return <InteractiveContent content={content} onWordClick={onWordClick} highlightQuery={highlightQuery} />;
  }

  return null;
};

export default ContentDisplay;