import PageHeader from '../../components/layout/PageHeader.jsx';
import GeneralSettingsForm from './GeneralSettingsForm.jsx';
import PasswordForm from './PasswordForm.jsx';

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Portal-wide values and your sign-in password." />
      <div className="settings-grid">
        <GeneralSettingsForm />
        <PasswordForm />
      </div>
    </>
  );
}
