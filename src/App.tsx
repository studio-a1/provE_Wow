import React, { useState, useCallback } from 'react';
import { AppStatus } from './types';
import { generateVirtualTryOnImage } from './services/geminiService';
import Header from './components/Header';
import ImageInputPage from './components/ImageInputPage';
import ResultPage from './components/ResultPage';
import LoadingOverlay from './components/LoadingOverlay';
import PaymentPage from './components/PaymentPage';

interface PendingGeneration {
  outfitSource: string | File;
  userImage: File;
}

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.Idle);
  const [generatedImageUrls, setGeneratedImageUrls] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingGeneration, setPendingGeneration] = useState<PendingGeneration | null>(null);

  const price = 7.99;

  const handleStartGeneration = useCallback(async (outfitSource: string | File, userImage: File) => {
    setPendingGeneration({ outfitSource, userImage });
    setStatus(AppStatus.AwaitingPayment);
    setError(null);
    setGeneratedImageUrls(null);
  }, []);

  const handleConfirmPayment = useCallback(async () => {
    if (!pendingGeneration) return;

    setStatus(AppStatus.Loading);
    
    try {
      const { outfitSource, userImage } = pendingGeneration;
      const imageUrls = await generateVirtualTryOnImage(outfitSource, userImage);
      setGeneratedImageUrls(imageUrls);
      setStatus(AppStatus.Success);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.';
      setError(`Falha ao gerar a imagem. ${errorMessage}`);
      setStatus(AppStatus.Error);
    } finally {
      setPendingGeneration(null);
    }
  }, [pendingGeneration]);


  const handleReset = useCallback(() => {
    setStatus(AppStatus.Idle);
    setGeneratedImageUrls(null);
    setError(null);
    setPendingGeneration(null);
  }, []);

  const renderContent = () => {
    switch (status) {
      case AppStatus.AwaitingPayment:
        return (
          <PaymentPage 
            price={price}
            onConfirm={handleConfirmPayment}
            onCancel={handleReset}
          />
        );
      case AppStatus.Success:
         return generatedImageUrls && generatedImageUrls.length > 0 ? (
          <ResultPage imageUrls={generatedImageUrls} onReset={handleReset} />
        ) : (
           <ImageInputPage 
            onGenerate={handleStartGeneration} 
            disabled={false} 
            error={"Algo deu errado, mas nenhuma imagem foi retornada."} 
          />
        );
      case AppStatus.Idle:
      case AppStatus.Error:
      default:
         return (
          <ImageInputPage 
            onGenerate={handleStartGeneration} 
            disabled={status === AppStatus.Loading} 
            error={error} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 selection:bg-sky-500/30">
      <Header />
      <main className="w-full max-w-5xl flex-grow flex flex-col items-center justify-center">
        {status === AppStatus.Loading && <LoadingOverlay />}
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
