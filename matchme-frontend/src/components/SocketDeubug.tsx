import { useSocket } from "../contexts/SocketContext";

function SocketDebug() {
    const { socket, isConnected } = useSocket();

      return (
    <div 
      style={{
        position: 'fixed',
        bottom: '10px',
        right: '10px',
        background: 'black',
        color: isConnected ? 'lime' : 'red',
        border: '2px solid',
        borderColor: isConnected ? 'lime' : 'red',
        padding: '10px 20px',
        fontFamily: 'monospace',
        zIndex: 9999,
      }}
    >
      <div>Socket Status: {isConnected ? 'CONNECTED' : 'DISCONNECTED'}</div>
      <div>Socket ID: {socket?.id || 'N/A'}</div>
    </div>
  );
}

export default SocketDebug;