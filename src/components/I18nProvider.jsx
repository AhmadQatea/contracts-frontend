import { useEffect } from 'react';
import { useLocaleStore } from '../store/localeStore';

export default function I18nProvider({ children }) {
  const init = useLocaleStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return children;
}
