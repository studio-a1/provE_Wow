import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { LinkIcon, PhotoIcon, ArrowUpOnSquareIcon, XCircleIcon, InformationCircleIcon } from './IconComponents';

interface ImageInputPageProps {
  onGenerate: (outfitSource: string | File, userImage: File) => void;
  disabled: boolean;
  error: string | null;
}

const ImageInputPage: React.FC<ImageInputPageProps> = ({ onGenerate, disabled, error }) => {
  const [inputMethod, setInputMethod] = useState<'url' | 'upload'>('url');
  
  const [outfitUrl, setOutfitUrl] = useState('');
  const [outfitFile, setOutfitFile] = useState<File | null>(null);
  
  const [userImage, setUserImage] = useState<File | null>(null);
  
  const [outfitFilePreview, setOutfitFilePreview] = useState<string | null>(null);
  const [userImagePreview, setUserImagePreview] = useState<string | null>(null);
  
  const [urlPreviewError, setUrlPreviewError] = useState(false);

  // States for advanced cropping
  const [crop, setCrop] = useState<{ x: number, y: number, width: number, height: number } | null>(null);
  const [action, setAction] = useState<'drawing' | 'moving' | 'resizing' | null>(null);
  const actionStartRef = useRef<{
    mouseX: number;
    mouseY: number;
    initialCrop: { x: number; y: number; width: number; height: number; };
    activeHandle: string | null;
  } | null>(null);

  const outfitPreviewRef = useRef<HTMLImageElement>(null);
  const outfitPreviewContainerRef = useRef<HTMLDivElement>(null);

  const resetComponentState = () => {
    setOutfitUrl('');
    setOutfitFile(null);
    setOutfitFilePreview(null);
    setUrlPreviewError(false);
    setCrop(null);
    setAction(null);
  };

  const handleUrlChange = (e: ChangeEvent<HTMLInputElement>) => {
    resetComponentState();
    setOutfitUrl(e.target.value);
  };

  const handleOutfitFileChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      resetComponentState();
      setOutfitFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setOutfitFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleUserImageChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUserImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // Cropping logic
  const getCroppedImageFile = (
    imageElement: HTMLImageElement,
    cropConfig: { x: number; y: number; width: number; height: number; }
  ): Promise<File> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const scaleX = imageElement.naturalWidth / imageElement.width;
      const scaleY = imageElement.naturalHeight / imageElement.height;
      
      canvas.width = cropConfig.width * scaleX;
      canvas.height = cropConfig.height * scaleY;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Falha ao obter o contexto do canvas'));
      }

      ctx.drawImage(
        imageElement,
        cropConfig.x * scaleX,
        cropConfig.y * scaleY,
        cropConfig.width * scaleX,
        cropConfig.height * scaleY,
        0,
        0,
        canvas.width,
        canvas.height
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('O canvas está vazio'));
            return;
          }
          const fileName = outfitFile?.name ? `cropped_${outfitFile.name}` : 'cropped_outfit.png';
          const fileType = outfitFile?.type || 'image/png';
          
          resolve(new File([blob], fileName, { type: fileType }));
        },
        'image/png',
        1
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let outfitSource = inputMethod === 'url' ? outfitUrl : outfitFile;

    if (outfitSource && userImage && isFormValid) {
        if (crop && crop.width > 10 && crop.height > 10 && outfitPreviewRef.current) {
            try {
                const croppedFile = await getCroppedImageFile(outfitPreviewRef.current, crop);
                onGenerate(croppedFile, userImage);
            } catch (err) {
                console.error("Falha ao recortar a imagem:", err);
            }
        } else {
            onGenerate(outfitSource, userImage);
        }
    }
  };
  
  const isOutfitValid = (inputMethod === 'url' && outfitUrl.trim() !== '' && !urlPreviewError) || (inputMethod === 'upload' && outfitFile !== null);
  const isFormValid = isOutfitValid && userImage !== null;

  useEffect(() => {
    if (outfitUrl) {
      setUrlPreviewError(false);
    }
  }, [outfitUrl]);
  
  // Advanced Cropping Handlers
  const getMousePos = useCallback((e: React.MouseEvent | MouseEvent): {x: number, y: number} => {
    if (!outfitPreviewContainerRef.current) return { x: 0, y: 0 };
    const rect = outfitPreviewContainerRef.current.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
    };
  }, []);
  
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const isCropElement = target.dataset.cropElement;

    if (isCropElement) return;

    setAction('drawing');
    const { x, y } = getMousePos(e);
    const newCrop = { x, y, width: 0, height: 0 };
    setCrop(newCrop);
    actionStartRef.current = {
        mouseX: x,
        mouseY: y,
        initialCrop: newCrop,
        activeHandle: null,
    };
  };

  const handleCropActionStart = (e: React.MouseEvent<HTMLDivElement>, currentAction: 'moving' | 'resizing', handle?: string) => {
      e.stopPropagation();
      if (!crop) return;
      
      setAction(currentAction);
      const { x, y } = getMousePos(e);
      actionStartRef.current = {
          mouseX: x,
          mouseY: y,
          initialCrop: { ...crop },
          activeHandle: handle || null,
      };
  }

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!action || !actionStartRef.current || !outfitPreviewContainerRef.current) return;
    
    const { x: mouseX, y: mouseY } = getMousePos(e);
    const { width: containerWidth, height: containerHeight } = outfitPreviewContainerRef.current.getBoundingClientRect();
    
    const { mouseX: startX, mouseY: startY, initialCrop, activeHandle: currentActiveHandle } = actionStartRef.current;
    
    let newCrop = { ...initialCrop };

    if (action === 'drawing') {
        const newX = Math.min(startX, mouseX);
        const newY = Math.min(startY, mouseY);
        const newWidth = Math.abs(mouseX - startX);
        const newHeight = Math.abs(mouseY - startY);
        newCrop = { x: newX, y: newY, width: newWidth, height: newHeight };

    } else if (action === 'moving') {
        const dx = mouseX - startX;
        const dy = mouseY - startY;
        newCrop.x = initialCrop.x + dx;
        newCrop.y = initialCrop.y + dy;

    } else if (action === 'resizing' && currentActiveHandle) {
        const dx = mouseX - startX;
        const dy = mouseY - startY;
        let { x, y, width, height } = initialCrop;
        
        if (currentActiveHandle.includes('e')) width += dx;
        if (currentActiveHandle.includes('w')) { width -= dx; x += dx; }
        if (currentActiveHandle.includes('s')) height += dy;
        if (currentActiveHandle.includes('n')) { height -= dy; y += dy; }
        
        if (width < 10) width = 10;
        if (height < 10) height = 10;

        newCrop = { x, y, width, height };
    }

    // Boundary checks
    newCrop.x = Math.max(0, newCrop.x);
    newCrop.y = Math.max(0, newCrop.y);
    if (newCrop.x + newCrop.width > containerWidth) {
      newCrop.width = containerWidth - newCrop.x;
    }
    if (newCrop.y + newCrop.height > containerHeight) {
      newCrop.height = containerHeight - newCrop.y;
    }

    setCrop(newCrop);
  }, [action, getMousePos]);

  const handleMouseUp = useCallback(() => {
    setAction(null);
    actionStartRef.current = null;
  }, []);

  useEffect(() => {
    if (action) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [action, handleMouseMove, handleMouseUp]);
  
  const outfitImageSrc = inputMethod === 'upload' ? outfitFilePreview : (outfitUrl ? `https://corsproxy.io/?${encodeURIComponent(outfitUrl)}` : null);
  const handleNames: ('nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e')[] = ['nw', 'ne', 'sw', 'se', 'n', 's', 'w', 'e'];

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Outfit Input */}
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 flex flex-col backdrop-blur-sm">
          <h2 className="text-2xl font-semibold text-sky-300 mb-4 flex items-center gap-3">
            <LinkIcon /> 1. Look de Inspiração
          </h2>

          <div className="flex border-b border-slate-600 mb-4">
            <button type="button" onClick={() => setInputMethod('url')} className={`px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none ${inputMethod === 'url' ? 'border-b-2 border-sky-400 text-sky-300' : 'text-slate-400 hover:text-slate-200'}`}>
              A partir de um Link
            </button>
            <button type="button" onClick={() => setInputMethod('upload')} className={`px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none ${inputMethod === 'upload' ? 'border-b-2 border-sky-400 text-sky-300' : 'text-slate-400 hover:text-slate-200'}`}>
              Carregar Arquivo
            </button>
          </div>

          {inputMethod === 'url' && (
            <div className="animate-fade-in-fast">
              <label htmlFor="outfit-url" className="text-slate-400 mb-2">URL da Imagem do Look</label>
              <input
                id="outfit-url"
                type="url"
                value={outfitUrl}
                onChange={handleUrlChange}
                placeholder="https://exemplo.com/imagem-da-roupa.jpg"
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg py-3 px-4 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition duration-200 text-slate-200"
                required={inputMethod === 'url'}
              />
            </div>
          )}

          {inputMethod === 'upload' && (
             <div className="animate-fade-in-fast">
              <label htmlFor="outfit-file" className="text-slate-400 mb-2">Carregue a imagem do look</label>
              <div className="w-full h-12 bg-slate-700/50 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-600 overflow-hidden relative group">
                <input
                  id="outfit-file"
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleOutfitFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  required={inputMethod === 'upload'}
                />
                <div className="text-center text-slate-400 flex items-center gap-2">
                  <ArrowUpOnSquareIcon width="24" height="24" />
                  <p className="text-sm">{outfitFile ? outfitFile.name : 'Clique para carregar um arquivo'}</p>
                </div>
              </div>
            </div>
          )}

          {outfitImageSrc && (
              <p className="text-sky-300/80 text-xs mt-4 text-center">
                  Dica: Clique e arraste na imagem para selecionar o look desejado.
              </p>
          )}

          <div 
            ref={outfitPreviewContainerRef}
            onMouseDown={handleMouseDown}
            className="mt-2 w-full h-64 bg-slate-700/50 rounded-lg flex items-center justify-center border border-slate-600 overflow-hidden relative select-none"
            style={{ cursor: outfitImageSrc ? 'crosshair' : 'default' }}
          >
            {outfitImageSrc ? (
              !urlPreviewError ? (
                <>
                  <img 
                    ref={outfitPreviewRef}
                    src={outfitImageSrc} 
                    alt="Pré-visualização do Look" 
                    className="w-full h-full object-contain pointer-events-none"
                    onError={() => setUrlPreviewError(true)}
                    crossOrigin="anonymous" // Required for canvas with external images
                  />
                  {crop && crop.width > 0 && (
                    <div
                      data-crop-element="true"
                      className="absolute border-2 border-dashed border-sky-400"
                      style={{
                        left: crop.x,
                        top: crop.y,
                        width: crop.width,
                        height: crop.height,
                        cursor: 'grab',
                      }}
                       onMouseDown={(e) => handleCropActionStart(e, 'moving')}
                    >
                      <div className="absolute inset-0 bg-sky-500/10" data-crop-element="true" />
                      {handleNames.map(handle => (
                         <div
                            key={handle}
                            data-crop-element="true"
                            className={`crop-handle handle-${handle}`}
                            onMouseDown={(e) => handleCropActionStart(e, 'resizing', handle)}
                          />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-red-400 p-4">
                  <p>Falha ao carregar a imagem.</p>
                  <p className="text-sm text-slate-400 mt-1">Verifique se o link está correto e é público.</p>
                </div>
              )
            ) : (
              <p className="text-slate-500">Pré-visualização da imagem</p>
            )}
            
            {crop && (
                <button
                    type="button"
                    onClick={() => setCrop(null)}
                    className="absolute top-2 right-2 p-1 bg-slate-900/50 rounded-full text-white hover:bg-slate-800 transition-colors z-20"
                    aria-label="Limpar seleção"
                >
                    <XCircleIcon />
                </button>
            )}
          </div>
        </div>

        {/* User Photo Input */}
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 flex flex-col backdrop-blur-sm">
           <h2 className="text-2xl font-semibold text-sky-300 mb-2 flex items-center gap-3">
            <PhotoIcon /> 2. Sua Foto
          </h2>
           <div className="text-slate-400 text-sm mb-4 flex items-start gap-2 p-3 bg-slate-900/40 rounded-lg">
              <InformationCircleIcon />
              <span>Para melhores resultados, use uma foto nítida de corpo inteiro, de frente para a câmera. Fotos da cintura para cima podem funcionar, mas as de corpo inteiro garantem que o look completo seja gerado corretamente.</span>
           </div>
           
           <div className="w-full flex-grow bg-slate-700/50 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-600 overflow-hidden relative group">
                <input
                    id="user-image"
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleUserImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    required
                />
                {userImagePreview ? (
                    <img src={userImagePreview} alt="Sua Foto" className="w-full h-full object-cover" />
                ) : (
                    <div className="text-center text-slate-400 flex flex-col items-center gap-2 pointer-events-none">
                        <PhotoIcon />
                        <p>Clique para carregar sua foto</p>
                    </div>
                )}
            </div>
        </div>
      </div>

      {error && (
        <div className="w-full max-w-2xl bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center" role="alert">
          <p>{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={!isFormValid || disabled}
        className="px-12 py-4 text-xl font-bold text-white bg-sky-600 rounded-full shadow-lg shadow-sky-900/50 hover:bg-sky-500 transition-all duration-300 disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed transform hover:scale-105 disabled:scale-100"
      >
        Gerar Meu Look
      </button>
    </form>
  );
};

export default ImageInputPage;
