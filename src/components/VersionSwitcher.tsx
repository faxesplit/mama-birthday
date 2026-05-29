type Version = 'original' | 'scenario';

type VersionSwitcherProps = {
  active: Version;
  onChange: (version: Version) => void;
};

export function VersionSwitcher({ active, onChange }: VersionSwitcherProps) {
  return (
    <nav aria-label="Переключатель версий" className="version-switcher">
      <button
        aria-pressed={active === 'original'}
        className={active === 'original' ? 'is-active' : ''}
        onClick={() => onChange('original')}
        type="button"
      >
        Авторская версия
      </button>
      <button
        aria-pressed={active === 'scenario'}
        className={active === 'scenario' ? 'is-active' : ''}
        onClick={() => onChange('scenario')}
        type="button"
      >
        По сценарию
      </button>
    </nav>
  );
}
