/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useCallback } from 'react';
import { streamDefinition, generateAsciiArt, AsciiArtData } from './services/geminiService';
import ContentDisplay from './components/ContentDisplay';
import SearchBar from './components/SearchBar';
import LoadingSkeleton from './components/LoadingSkeleton';
import AsciiArtDisplay from './components/AsciiArtDisplay';

// A curated list of "banger" words and phrases for the random button.
const PREDEFINED_WORDS = [
  // List 1
  'Баланс', 'Гармония', 'Диссонанс', 'Единство', 'Фрагментация', 'Ясность', 'Неоднозначность', 'Присутствие', 'Отсутствие', 'Созидание', 'Разрушение', 'Свет', 'Тень', 'Начало', 'Конец', 'Подъем', 'Падение', 'Связь', 'Изоляция', 'Надежда', 'Отчаяние',
  // Complex phrases from List 1
  'Порядок и хаос', 'Свет и тень', 'Звук и тишина', 'Форма и бесформенность', 'Бытие и небытие', 'Присутствие и отсутствие', 'Движение и неподвижность', 'Единство и множественность', 'Конечное и бесконечное', 'Сакральное и профанное', 'Память и забвение', 'Вопрос и ответ', 'Поиск и открытие', 'Путешествие и пункт назначения', 'Сон и реальность', 'Время и вечность', 'Я и другой', 'Известное и неизвестное', 'Сказанное и несказанное', 'Видимое и невидимое',
  // List 2
  'Зигзаг', 'Волны', 'Спираль', 'Отскок', 'Наклон', 'Капля', 'Растяжение', 'Сжатие', 'Парение', 'Падение', 'Вращение', 'Таяние', 'Подъем', 'Скручивание', 'Взрыв', 'Стопка', 'Зеркало', 'Эхо', 'Вибрация',
  // List 3
  'Гравитация', 'Трение', 'Импульс', 'Инерция', 'Турбулентность', 'Давление', 'Напряжение', 'Колебание', 'Фрактал', 'Квант', 'Энтропия', 'Вихрь', 'Резонанс', 'Равновесие', 'Центрифуга', 'Эластичность', 'Вязкость', 'Преломление', 'Диффузия', 'Каскад', 'Левитация', 'Намагничивание', 'Поляризация', 'Ускорение', 'Сжатие', 'Волнение',
  // List 4
  'Лиминальность', 'Эфемерность', 'Парадокс', 'Дух времени', 'Метаморфоза', 'Синестезия', 'Рекурсия', 'Эмерджентность', 'Диалектика', 'Апофения', 'Лимб', 'Поток', 'Возвышенное', 'Жуткое', 'Палимпсест', 'Химера', 'Пустота', 'Трансцендентность', 'Невыразимое', 'Квалиа', 'Гештальт', 'Симулякр', 'Бездна',
  // List 5
  'Экзистенциальный', 'Нигилизм', 'Солипсизм', 'Феноменология', 'Герменевтика', 'Деконструкция', 'Постмодерн', 'Абсурдизм', 'Катарсис', 'Прозрение', 'Меланхолия', 'Ностальгия', 'Тоска', 'Грёзы', 'Пафос', 'Этос', 'Логос', 'Миф', 'Анамнез', 'Интертекстуальность', 'Метапроза', 'Поток', 'Лакуна', 'Цезура', 'Анжамбеман'
];
const UNIQUE_WORDS = [...new Set(PREDEFINED_WORDS)];


/**
 * Creates a simple ASCII art bounding box as a fallback.
 * @param topic The text to display inside the box.
 * @returns An AsciiArtData object with the generated art.
 */
const createFallbackArt = (topic: string): AsciiArtData => {
  const displayableTopic = topic.length > 20 ? topic.substring(0, 17) + '...' : topic;
  const paddedTopic = ` ${displayableTopic} `;
  const topBorder = `┌${'─'.repeat(paddedTopic.length)}┐`;
  const middle = `│${paddedTopic}│`;
  const bottomBorder = `└${'─'.repeat(paddedTopic.length)}┘`;
  return {
    art: `${topBorder}\n${middle}\n${bottomBorder}`
  };
};

type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [currentTopic, setCurrentTopic] = useState<string>('Гипертекст');
  const [content, setContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [asciiArt, setAsciiArt] = useState<AsciiArtData | null>(null);
  const [generationTime, setGenerationTime] = useState<number | null>(null);
  const [highlightQuery, setHighlightQuery] = useState<string>('');
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    return savedTheme || 'dark'; // Default to dark theme
  });


  useEffect(() => {
    document.body.classList.toggle('dark-mode', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!currentTopic) return;

    let isCancelled = false;

    const fetchContentAndArt = async () => {
      setIsLoading(true);
      setError(null);
      setContent('');
      setAsciiArt(null);
      setGenerationTime(null);
      setHighlightQuery('');
      const startTime = performance.now();

      generateAsciiArt(currentTopic)
        .then(art => {
          if (!isCancelled) setAsciiArt(art);
        })
        .catch(err => {
          if (!isCancelled) {
            console.error("Failed to generate ASCII art:", err);
            setAsciiArt(createFallbackArt(currentTopic));
          }
        });

      let accumulatedContent = '';
      try {
        for await (const chunk of streamDefinition(currentTopic)) {
          if (isCancelled) break;
          
          if (chunk.startsWith('Error:') || chunk.startsWith('Ошибка:')) {
            throw new Error(chunk);
          }
          accumulatedContent += chunk;
          if (!isCancelled) {
            setContent(accumulatedContent);
          }
        }
      } catch (e: unknown) {
        if (!isCancelled) {
          const errorMessage = e instanceof Error ? e.message : 'Произошла неизвестная ошибка';
          setError(errorMessage);
          setContent('');
          console.error(e);
        }
      } finally {
        if (!isCancelled) {
          const endTime = performance.now();
          setGenerationTime(endTime - startTime);
          setIsLoading(false);
        }
      }
    };

    fetchContentAndArt();
    
    return () => {
      isCancelled = true;
    };
  }, [currentTopic]);

  const handleWordClick = useCallback((word: string) => {
    const newTopic = word.trim();
    if (newTopic && newTopic.toLowerCase() !== currentTopic.toLowerCase()) {
      setCurrentTopic(newTopic);
    }
  }, [currentTopic]);

  const handleSearch = useCallback((topic: string) => {
    const newTopic = topic.trim();
    if (newTopic && newTopic.toLowerCase() !== currentTopic.toLowerCase()) {
      setCurrentTopic(newTopic);
    }
  }, [currentTopic]);

  const handleRandom = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setContent('');
    setAsciiArt(null);

    const randomIndex = Math.floor(Math.random() * UNIQUE_WORDS.length);
    let randomWord = UNIQUE_WORDS[randomIndex];

    if (randomWord.toLowerCase() === currentTopic.toLowerCase()) {
      const nextIndex = (randomIndex + 1) % UNIQUE_WORDS.length;
      randomWord = UNIQUE_WORDS[nextIndex];
    }
    setCurrentTopic(randomWord);
  }, [currentTopic]);

  const handleToggleTheme = useCallback(() => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  }, []);

  return (
    <div>
      <SearchBar onSearch={handleSearch} onRandom={handleRandom} isLoading={isLoading} onToggleTheme={handleToggleTheme} theme={theme}/>
      
      <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ textTransform: 'uppercase' }}>
          Бесконечная WIKI
        </h1>
        <AsciiArtDisplay artData={asciiArt} topic={currentTopic} />
      </header>
      
      <main>
        <div>
          <h2 style={{ marginBottom: '2rem', textTransform: 'capitalize' }}>
            {currentTopic}
          </h2>

          <div className="find-container">
            <input
              type="text"
              value={highlightQuery}
              onChange={(e) => setHighlightQuery(e.target.value)}
              placeholder="Найти в тексте..."
              className="find-input"
              aria-label="Найти слово в тексте"
              disabled={isLoading || content.length === 0}
            />
          </div>

          {error && (
            <div className="error-box">
              <p style={{ margin: 0 }}>Произошла ошибка</p>
              <p style={{ marginTop: '0.5rem', margin: 0 }}>{error}</p>
            </div>
          )}
          
          {isLoading && content.length === 0 && !error && (
            <LoadingSkeleton />
          )}

          {content.length > 0 && !error && (
             <ContentDisplay 
               content={content} 
               isLoading={isLoading} 
               onWordClick={handleWordClick}
               highlightQuery={highlightQuery}
             />
          )}

          {!isLoading && !error && content.length === 0 && (
            <div style={{ color: '#888', padding: '2rem 0' }}>
              <p>Не удалось сгенерировать контент.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="sticky-footer">
        <p className="footer-text" style={{ margin: 0 }}>
          Бесконечная WIKI от <a href="https://github.com/Vox3l1337" target="_blank" rel="noopener noreferrer">mottt</a>
          {generationTime && ` · Сгенерировано за ${Math.round(generationTime)}ms`}
        </p>
      </footer>
    </div>
  );
};

export default App;