import React, { useState } from 'react';

interface PaymentPageProps {
  price: number;
  onConfirm: () => void;
  onCancel: () => void;
}

// Placeholder for a PIX QR Code image (as a data URI)
const pixQrCodeImage = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiI+PHJlY3Qgd2lkdGg9IjI1NiIgaGVpZ2h0PSIyNTYiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNMTAwLjQ5IDEyOS41MWExMiAxMiAwIDEgMSAtMTcgLTE3IDEyIDEyIDAgMCAxIDE3IDE3Wm01NiA1NmExMiAxMiAwIDEgMCAtMTcgMTcgMTIgMTIgMCAwIDAgMTcgLTE3Wm0tNTYgMGEyOCAyOCAwIDEgMSAtMjggLTI4IDI4IDI4IDAgMCAxIDI4IDI4Wm0xLjQxLTg2LjUxaDIyLjA4djIyLjA4aC0yMi4wOFptLTguNDkgOC40OXYtOC40OWgtOC40OXY4LjQ5aDguNDlaTTg4IDg4aDI4djI4SDg4Wm0yOC40OSA3MC41MWgtMjIuMDh2LTIyLjA4aDIyLjA4Wm01MC41MS0xOC41MWg4LjQ5di04LjQ5aC04LjQ5Wm0tOC40OS02NC41MWgtOC40OXY4LjQ5aDguNDlaTTE3MiAxNzJoMjh2MjhIMTcyWm0wLTg0aDI4djI4SDE3MlptLTU2IDU2YTQwIDQwIDAgMSAwIC00MCA0MCA0MCA0MCAwIDAgMCA0MCA0MFptMzAtODZhMTIgMTIgMCAxIDAgLTE3IDE3IDEyIDEyIDAgMCAwIDE3LTE3Wm0tNTYgMGE0NCA0NCAwIDEgMSA0NCA0NCA0NCA0NCAwIDAgMSAtNDQgNDRabTEyOC04NGExMiAxMiAwIDEgMSAtMTcgLTE3IDEyIDEyIDAgMCAxIDE3IDE3Wm01NiA1NmExMiAxMiAwIDEgMCAtMTcgMTcgMTIgMTIgMCAwIDAgMTcgLTE3Wm0tNTYgMGEyOCAyOCAwIDEgMSAtMjggLTI4IDI4IDI4IDAgMCAxIDI4IDI4Wm0yOC0xMTZhNDQgNDQgMCAxIDAgNDQgNDQgNDQgNDQgMCAwIDAgLTQ0LTQ0Wk00NCA0NGgyOHYyOEg0NFptMTQwIDB2MjhoMjhWNDRoLTI4Wm0tNzYgMTY4aDI4djI4SDg4Wm0xNC44My0xNTQuODNhMTIgMTIgMCAxIDEgMTcgMTcgMTIgMTIgMCAwIDEgLTE3LTE3Wm0wIDEyOGExMiAxMiAwIDEgMCAxNyAtMTcgMTIgMTIgMCAwIDAgLTE3IDE3Wm0xMjggMGEyOCAyOCAwIDEgMSAyOCAyOCAyOCAyOCAwIDAgMSAtMjggMjhabS0yOC0xMTZhNDAgNDAgMCAxIDAgNDAgLTQwIDQwIDQwIDAgMCAwIC00MCA0MFptLTg4IDg4YTI4IDI4IDAgMSAxIC0yOCAyOCAyOCAyOCAwIDAgMSAyOC0yOFptMjggMTE2YTQ0IDQ0IDAgMSA MCA0NCA0NCA0NCA0NCAwIDAgMCAtNDQtNDRabTEwOC0xNDBhMTIgMTIgMCAxIDAgMTcgMTcgMTIgMTIgMCAwIDAgLTE3LTE3Wm0tNTYgMGEyOCAyOCAwIDEgMSAyOCAtMjggMjggMjggMCAwIDEgLTI4IDI4Wm0yOCAxMTZhNDAgNDAgMCAxIDAgNDAgNDAgNDAgNDAgMCAwIDAgLTQwLTQwWm04OC04OGEyOCAyOCAwIDEgMSAtMjggMjggMjggMjggMCAwIDEgMjgtMjhabS01NiAxMTJhMTIgMTIgMCAxIDAgLTE3IDE3IDEyIDEyIDAgMCAwIDE3LTE3Wk00NCAxODhoMjh2MjhIND NabTEyNS40OS0xMTYuNDlhMTIgMTIgMCAxIDAgMTcgLTE3IDEyIDEyIDAgMCAwIC0xNyAxN1ptLTY5LjQ5LTY5LjQ5YTEyIDEyIDAgMSAxIDE3IDE3IDEyIDEyIDAgMCAxIC0xNyAtMTdaIiBmaWxsPSIjMDAwIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiLz48L3N2Zz4=";
const pixCopyPasteCode = "00020126580014br.gov.bcb.pix0136123e4567-e89b-12d3-a456-4266554400005204000053039865802BR5913NOME DO VENDEDOR6009SAO PAULO62070503***6304ABCD";

const PaymentPage: React.FC<PaymentPageProps> = ({ price, onConfirm, onCancel }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(pixCopyPasteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-6 animate-fade-in bg-slate-800/50 p-8 rounded-2xl border border-slate-700 backdrop-blur-sm">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
        Quase lá!
      </h2>
      <p className="text-slate-300 text-center">Para gerar seu novo look, finalize o pagamento via PIX.</p>
      
      <div className="text-center bg-slate-900/50 p-4 rounded-lg w-full">
        <p className="text-slate-400">Valor a pagar:</p>
        <p className="text-4xl font-bold text-white">
          R$ {price.toFixed(2).replace('.', ',')}
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 w-full">
        <p className="font-semibold text-sky-300">1. Escaneie o QR Code</p>
        <div className="bg-white p-2 rounded-lg">
           <img src={pixQrCodeImage} alt="PIX QR Code" className="w-48 h-48" />
        </div>
      </div>
      
      <div className="w-full text-center">
        <p className="text-slate-400">ou</p>
      </div>

      <div className="flex flex-col items-center gap-2 w-full">
        <p className="font-semibold text-sky-300">2. Use o PIX Copia e Cola</p>
        <div className="w-full bg-slate-700/50 border border-slate-600 rounded-lg p-2 flex items-center gap-2">
            <input 
                type="text" 
                readOnly 
                value={pixCopyPasteCode} 
                className="bg-transparent text-xs text-slate-400 w-full outline-none"
            />
            <button 
                onClick={handleCopy}
                className="px-3 py-1 text-sm bg-sky-600 hover:bg-sky-500 rounded-md text-white transition-colors"
            >
                {copied ? 'Copiado!' : 'Copiar'}
            </button>
        </div>
      </div>

      <div className="mt-4 w-full flex flex-col items-center gap-4">
         <p className="text-xs text-slate-500 text-center">
           Após o pagamento, o sistema irá processar sua solicitação.
           <br/>
           (Nesta demonstração, clique abaixo para continuar)
         </p>
        <button
          onClick={onConfirm}
          className="w-full px-12 py-4 text-lg font-bold text-white bg-sky-600 rounded-full shadow-lg shadow-sky-900/50 hover:bg-sky-500 transition-all duration-300 transform hover:scale-105"
        >
          Já paguei, gerar meu look!
        </button>
        <button
          onClick={onCancel}
          className="text-slate-400 hover:text-slate-200 transition-colors"
        >
          Cancelar e voltar
        </button>
      </div>
    </div>
  );
};

export default PaymentPage;
