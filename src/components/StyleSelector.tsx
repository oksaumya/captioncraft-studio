/**
 * StyleSelector Component - CaptionCraft Studio
 * Professional caption style selection with live previews and detailed comparisons
 */

'use client';

import React from 'react';
import { Check, Play, Sparkles, Monitor, Tv, Music } from 'lucide-react';
import type { StyleSelectorProps, CaptionStyle, CaptionStyleConfig } from '@/types';

/**
 * Available caption style configurations
 */
const CAPTION_STYLES: CaptionStyleConfig[] = [
  {
    id: 'youtube',
    name: 'YouTube Style',
    description: 'Bottom-centered captions with semi-transparent background',
    preview: 'Classic social media style with black background and white text',
    position: 'bottom',
    background: true,
    animation: 'fade',
  },
  {
    id: 'news',
    name: 'News Ticker',
    description: 'Top bar style similar to news broadcasts',
    preview: 'Professional news-style banner across the top of the video',
    position: 'top',
    background: true,
    animation: 'slide',
  },
  {
    id: 'karaoke',
    name: 'Karaoke Highlight',
    description: 'Word-by-word highlighting for sync with speech',
    preview: 'Interactive highlighting that follows the spoken words',
    position: 'bottom',
    background: false,
    animation: 'highlight',
  },
];

const StyleSelector: React.FC<StyleSelectorProps> = ({
  selectedStyle,
  onStyleChange,
  availableStyles = CAPTION_STYLES
}) => {
  /**
   * Renders preview demonstration for each style
   */
  const renderStylePreview = (style: CaptionStyleConfig) => {
    const baseClasses = "relative w-full h-32 bg-gray-900 rounded-lg overflow-hidden";
    const textClasses = "absolute text-white font-medium px-3 py-1 rounded";
    
    // Sample text for preview
    const sampleText = "Sample caption text here";
    
    switch (style.id) {
      case 'youtube':
        return (
          <div className={baseClasses}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            <div className={`${textClasses} bottom-4 left-1/2 transform -translate-x-1/2 bg-black/80 text-sm`}>
              {sampleText}
            </div>
          </div>
        );
      
      case 'news':
        return (
          <div className={baseClasses}>
            <div className="absolute top-0 left-0 right-0 bg-red-600 text-white p-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
                <span className="text-sm font-medium">LIVE</span>
                <span className="ml-4 text-sm">{sampleText}</span>
              </div>
            </div>
          </div>
        );
      
      case 'karaoke':
        return (
          <div className={baseClasses}>
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
              {sampleText.split(' ').map((word, index) => (
                <span
                  key={index}
                  className={`text-lg font-bold transition-all duration-300 ${
                    index === 1 
                      ? 'text-yellow-400 scale-110 drop-shadow-lg' 
                      : 'text-white drop-shadow-md'
                  }`}
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
        );
      
      default:
        return <div className={baseClasses} />;
    }
  };

  /**
   * Returns style-specific feature list
   */
  const getStyleFeatures = (style: CaptionStyleConfig): string[] => {
    const features: string[] = [];
    
    switch (style.id) {
      case 'youtube':
        features.push(
          'Bottom-centered positioning',
          'Semi-transparent background',
          'Fade in/out animations',
          'Mobile-friendly sizing',
          'High contrast text'
        );
        break;
      
      case 'news':
        features.push(
          'Top banner placement',
          'Colored background bar',
          'Sliding text animations',
          'Professional appearance',
          'Breaking news style'
        );
        break;
      
      case 'karaoke':
        features.push(
          'Word-by-word highlighting',
          'Synchronized with speech',
          'Dynamic color changes',
          'Interactive feel',
          'Perfect for music videos'
        );
        break;
    }
    
    return features;
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Style Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {availableStyles.map((style) => {
          const isSelected = selectedStyle === style.id;
          const Icon = style.id === 'youtube' ? Monitor : style.id === 'news' ? Tv : Music;
          
          return (
            <div
              key={style.id}
              className={`
                relative bg-white border-2 rounded-3xl p-8 cursor-pointer 
                transition-all duration-300 hover:shadow-xl hover:-translate-y-1
                ${isSelected 
                  ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-xl' 
                  : 'border-gray-200 hover:border-indigo-300'
                }
              `}
              onClick={() => onStyleChange(style.id as CaptionStyle)}
            >
              {/* Selection Indicator */}
              {isSelected && (
                <div className="absolute -top-3 -right-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full p-2 shadow-lg">
                  <Check className="w-5 h-5 text-white" />
                </div>
              )}

              {/* Style Icon */}
              <div className="mb-6">
                <div className={`
                  w-16 h-16 rounded-2xl flex items-center justify-center mx-auto
                  ${isSelected 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500' 
                    : 'bg-gray-100'
                  }
                `}>
                  <Icon className={`w-8 h-8 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                </div>
              </div>

              {/* Style Preview */}
              <div className="mb-6">
                {renderStylePreview(style)}
              </div>

              {/* Style Info */}
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center justify-center">
                    {style.name}
                    {isSelected && (
                      <Sparkles className="ml-2 w-5 h-5 text-indigo-500" />
                    )}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {style.description}
                  </p>
                </div>

                {/* Style Features */}
                <div className="bg-gray-50 rounded-2xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <Play className="w-4 h-4 mr-2" />
                    Key Features
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-2">
                    {getStyleFeatures(style).slice(0, 3).map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <div className="w-2 h-2 bg-indigo-400 rounded-full mr-3 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Best For Tag */}
                <div className="text-center">
                  <span className={`
                    inline-block px-4 py-2 rounded-full text-sm font-medium
                    ${isSelected 
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                      : 'bg-gray-100 text-gray-600'
                    }
                  `}>
                    Best for: {style.id === 'youtube' ? 'Social Media' : style.id === 'news' ? 'Professional' : 'Music Videos'}
                  </span>
                </div>

                {/* Select Button */}
                <button
                  onClick={() => onStyleChange(style.id as CaptionStyle)}
                  className={`
                    w-full py-3 px-4 rounded-xl font-semibold transition-all duration-200
                    ${isSelected
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  {isSelected ? 'Selected ✓' : 'Select Style'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Comparison Table */}
      <div className="mt-16 bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
        <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Detailed Style Comparison
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-4 pr-6 font-semibold text-gray-700">Feature</th>
                {availableStyles.map((style) => (
                  <th key={style.id} className="text-center py-4 px-4 font-semibold text-gray-700">
                    <div className="flex flex-col items-center space-y-2">
                      <div className={`
                        w-10 h-10 rounded-xl flex items-center justify-center
                        ${selectedStyle === style.id 
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500' 
                          : 'bg-gray-100'
                        }
                      `}>
                        {style.id === 'youtube' ? <Monitor className={`w-5 h-5 ${selectedStyle === style.id ? 'text-white' : 'text-gray-600'}`} /> :
                         style.id === 'news' ? <Tv className={`w-5 h-5 ${selectedStyle === style.id ? 'text-white' : 'text-gray-600'}`} /> :
                         <Music className={`w-5 h-5 ${selectedStyle === style.id ? 'text-white' : 'text-gray-600'}`} />}
                      </div>
                      <span className="text-sm">{style.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-gray-600">
              {[
                { label: 'Position', values: ['Bottom Center', 'Top Banner', 'Bottom Dynamic'] },
                { label: 'Background', values: ['Semi-transparent', 'Solid Color', 'None'] },
                { label: 'Animation', values: ['Fade In/Out', 'Slide Left', 'Word Highlight'] },
                { label: 'Mobile Friendly', values: ['✅ Excellent', '✅ Good', '✅ Good'] },
                { label: 'Accessibility', values: ['✅ High Contrast', '✅ Clear Text', '⚠️ Color Dependent'] },
                { label: 'Use Cases', values: ['Social Media', 'News & Corporate', 'Music & Entertainment'] },
              ].map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 pr-6 font-medium text-gray-900">{row.label}</td>
                  {row.values.map((value, colIndex) => (
                    <td key={colIndex} className="text-center py-4 px-4 text-sm">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Style Summary */}
      {selectedStyle && (
        <div className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-2xl p-6">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-indigo-500 mr-2" />
            <h4 className="text-lg font-semibold text-indigo-900">
              You&apos;ve Selected: {availableStyles.find(s => s.id === selectedStyle)?.name}
            </h4>
          </div>
          <p className="text-indigo-800 text-center max-w-2xl mx-auto">
            {availableStyles.find(s => s.id === selectedStyle)?.preview}
          </p>
          <div className="mt-4 text-center">
            <span className="inline-block bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium">
              Ready to preview your captions!
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default StyleSelector;
