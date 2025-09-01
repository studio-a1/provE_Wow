import React, { useState, useCallback } from 'react';
import type { AppStatus } from './types';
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
  const [status, setStatus] = useState<AppStatus>('Idle');
  const [generatedImageUrls, setGeneratedImageUrls] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingGeneration, setPendingGeneration] = useState<PendingGeneration | null>(null);

  const price = 7.99;

  const handleStartGeneration = useCallback(async (outfitSource: string | File, userImage: File) => {
    setPendingGeneration({ outfitSource, userImage });
    setStatus('AwaitingPayment');
    setError(null);
    setGeneratedImageUrls(null);
  }, []);

  const handleConfirmPayment = useCallback(async () => {
    if (!pendingGeneration) return;

    setStatus('Loading');
    
    try {
      const { outfitSource, userImage } = pendingGeneration;
      const imageUrls = await generateVirtualTryOnImage(outfitSource, userImage);
      setGeneratedImageUrls(imageUrls);
      setStatus('Success');
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.';
      setError(`Falha ao gerar a imagem. ${errorMessage}`);
      setStatus('Error');
    } finally {
      setPendingGeneration(null);
    }
  }, [pendingGeneration]);


  const handleReset = useCallback(() => {
    setStatus('Idle');
    setGeneratedImageUrls(null);
    setError(null);
    setPendingGeneration(null);
  }, []);

  const renderContent = () => {
    switch (status) {
      case 'AwaitingPayment':
        return (
          <PaymentPage 
            price={price}
            onConfirm={handleConfirmPayment}
            onCancel={handleReset}
          />
        );
      case 'Success':
         return generatedImageUrls && generatedImageUrls.length > 0 ? (
          <ResultPage imageUrls={generatedImageUrls} onReset={handleReset} />
        ) : (
           <ImageInputPage 
            onGenerate={handleStartGeneration} 
            disabled={false} 
            error={"Algo deu errado, mas nenhuma imagem foi retornada."} 
          />
        );
      case 'Idle':
      case 'Error':
      default:
         return (
          <ImageInputPage 
            onGenerate={handleStartGeneration} 
            disabled={status === 'Loading'} 
            error={error} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 selection:bg-sky-500/30">
      <Header />
      <main className="w-full max-w-5xl flex-grow flex flex-col items-center justify-center">
        {status === 'Loading' && <LoadingOverlay />}
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
