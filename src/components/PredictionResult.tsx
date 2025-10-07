import React from 'react';
import { AlertTriangle, CheckCircle, Activity, TrendingUp, Shield, Zap } from 'lucide-react';
import { PredictionResult as PredictionType } from '../types';

interface PredictionResultProps {
  prediction: PredictionType;
}

const PredictionResult: React.FC<PredictionResultProps> = ({ prediction }) => {
  const { prediction: pred, diseaseInfo } = prediction;
  
  const isHealthy = diseaseInfo.name.toLowerCase().includes('healthy') || 
                   diseaseInfo.name.toLowerCase().includes('fresh');

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'none': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600 bg-green-50';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
      {/* Header */}
      <div className={`p-6 ${isHealthy ? 'bg-gradient-to-r from-green-50 to-green-100' : 'bg-gradient-to-r from-red-50 to-orange-100'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {isHealthy ? (
              <div className="p-2 bg-green-100 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            ) : (
              <div className="p-2 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            )}
            <div>
              <h3 className="text-xl font-bold text-gray-900">{diseaseInfo.name}</h3>
              <p className="text-sm text-gray-600">Analysis completed</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getSeverityColor(diseaseInfo.severity)}`}>
            {diseaseInfo.severity} Risk
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Confidence Score */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-gray-600" />
            <span className="font-medium text-gray-900">Confidence Score</span>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-bold ${getConfidenceColor(pred.confidence)}`}>
            {pred.confidence}%
          </div>
        </div>

        {/* All Predictions */}
        {pred.allPredictions && pred.allPredictions.length > 1 && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2" />
              Detailed Analysis
            </h4>
            <div className="space-y-2">
              {pred.allPredictions.map((p, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-700">{p.label}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-blue-500"
                        style={{ width: `${p.confidence}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12 text-right">
                      {p.confidence}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disease Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Symptoms */}
          {diseaseInfo.symptoms && diseaseInfo.symptoms.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <AlertTriangle className="h-4 w-4 mr-2 text-orange-500" />
                Symptoms
              </h4>
              <ul className="space-y-2">
                {diseaseInfo.symptoms.map((symptom, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start">
                    <span className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {symptom}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Causes */}
          {diseaseInfo.causes && diseaseInfo.causes.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <Zap className="h-4 w-4 mr-2 text-red-500" />
                Possible Causes
              </h4>
              <ul className="space-y-2">
                {diseaseInfo.causes.map((cause, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start">
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {cause}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Treatment and Prevention */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Treatment */}
          {diseaseInfo.treatment && diseaseInfo.treatment.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <Activity className="h-4 w-4 mr-2 text-blue-500" />
                Treatment
              </h4>
              <ul className="space-y-2">
                {diseaseInfo.treatment.map((treatment, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {treatment}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Prevention */}
          {diseaseInfo.prevention && diseaseInfo.prevention.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <Shield className="h-4 w-4 mr-2 text-green-500" />
                Prevention
              </h4>
              <ul className="space-y-2">
                {diseaseInfo.prevention.map((prevention, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {prevention}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Action Recommendation */}
        {!isHealthy && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <h5 className="font-medium text-yellow-800">Immediate Action Recommended</h5>
                <p className="text-sm text-yellow-700 mt-1">
                  This cotton plant shows signs of disease. Consider consulting with our AI assistant below 
                  for detailed treatment guidance, or contact a local agricultural extension service.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionResult;