export default function Header({ subtitle }) {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Prototipo web</p>
        <h1>Restaurante QR</h1>
        <p>{subtitle}</p>
      </div>
    </header>
  );
}
