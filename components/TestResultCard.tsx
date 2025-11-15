
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { TestCase } from '../types.ts';
import { CheckCircleIcon, DocumentTextIcon } from './icons.tsx';

interface TestResultCardProps {
  testCase: TestCase;
}

const TestResultCard: React.FC<TestResultCardProps> = ({ testCase }) => {
  return (
    <article className="card-gradient-border rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-blue-500/20 hover:border-blue-500/80">
      <div className="p-5 bg-[#161b22]">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <span className="inline-block bg-gray-700 text-blue-300 text-xs font-semibold px-2.5 py-1 rounded-full">
              {testCase.category}
            </span>
          </div>
          <div className="flex-grow">
            <h3 className="text-lg font-bold text-white mb-3">{testCase.title}</h3>
            
            <div className="mb-4">
              <h4 className="flex items-center gap-2 text-md font-semibold text-gray-300 mb-2">
                <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                Pasos de la Prueba
              </h4>
              <div className="prose prose-invert prose-sm text-gray-400 markdown-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{testCase.steps}</ReactMarkdown>
              </div>
            </div>

            <div>
              <h4 className="flex items-center gap-2 text-md font-semibold text-gray-300 mb-2">
                <CheckCircleIcon className="h-5 w-5 text-green-400" />
                Resultado Esperado
              </h4>
              <p className="text-gray-400 text-sm">{testCase.expectedResult}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default TestResultCard;
