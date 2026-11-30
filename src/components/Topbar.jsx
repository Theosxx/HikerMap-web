
export default function Topbar({ activeMenu }) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>HikerMap</span>
        <span>/</span>
        <strong>{activeMenu}</strong>
      </div>
    </header>
  )
}
