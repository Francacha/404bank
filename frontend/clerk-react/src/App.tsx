import { SignedIn, SignedOut, SignInButton, UserButton, useAuth } from "@clerk/clerk-react";
import { useState, useEffect } from "react";
import './App.css';

// Definimos una "Interface" para que TypeScript sepa qué tiene una cuenta
interface Cuenta {
  tipo_cuenta: string;
  simbolo: string;
  cbu: string;
  saldo: string;
}

function App() {
  const { getToken } = useAuth(); // Función mágica para obtener el Token
  const [cuentas, setCuentas] = useState<Cuenta[]>([]); // Estado para guardar las cuentas
  const [error, setError] = useState<string | null>(null);

  // Función para pedir los datos al servidor
  const consultarBanco = async () => {
    try {
      const token = await getToken(); // 1. Obtenemos el Token de Clerk
      
      // 2. Hacemos la llamada al Backend (ajustá el puerto si usas otro)
      const response = await fetch('http://localhost:3000/api/cuentas/mis-cuentas', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`, // <-- Mandamos el pase VIP
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error("Error en la conexión con el banco");
      }

      const data = await response.json();
      setCuentas(data.cuentas); // 3. Guardamos los datos en el estado de React
    } catch (err) {
      console.error(err);
      setError("No pudimos conectar con el servidor del banco.");
    }
  };

  // El useEffect hace que la función corra apenas el usuario entra/se loguea
  useEffect(() => {
    consultarBanco();
  }, []);

  return (
    <div className="app-container">
      <header className="bank-header">
        <div className="logo-section">
          <h1>🏦 404Bank <span className="tag">Online</span></h1>
        </div>
        <div className="user-section">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="btn-login">Ingresar al Homebanking</button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton afterSignOutUrl="/"/>
          </SignedIn>
        </div>
      </header>

      <main className="bank-main">
        <SignedOut>
          <div className="hero">
            <h2>Tu dinero, seguro y siempre a mano.</h2>
            <p>Iniciá sesión para consultar tus saldos y realizar transferencias.</p>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="dashboard">
            <h2>Hola, bienvenido de nuevo 👋</h2>
            
            {error && <p className="error-msg">{error}</p>}

            <div className="grid-cuentas">
              {cuentas.length > 0 ? (
                cuentas.map((cuenta, index) => (
                  <div key={index} className="cuenta-card">
                    <span className="tipo">{cuenta.tipo_cuenta}</span>
                    <p className="cbu">CBU: {cuenta.cbu}</p>
                    <h3 className="saldo">
                      {cuenta.simbolo} {parseFloat(cuenta.saldo).toLocaleString('es-AR')}
                    </h3>
                  </div>
                ))
              ) : (
                <p>Consultando saldos en la bóveda...</p>
              )}
            </div>
            
            <button className="btn-refresh" onClick={consultarBanco}>Actualizar Saldos</button>
          </div>
        </SignedIn>
      </main>
    </div>
  );
}

export default App;