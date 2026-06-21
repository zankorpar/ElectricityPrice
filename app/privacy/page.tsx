export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white py-16 px-6">
      <div className="max-w-2xl mx-auto prose">
        <h1>Privacy Policy</h1>
        <p>Last updated: May 2026</p>

        <h2>What data we collect</h2>
        <p>
          When you use the calculator we record the following metadata about
          your session:
        </p>
        <ul>
          <li>An anonymous session identifier stored in your browser</li>
          <li>
            Your IP address and approximate country (only if you have given
            consent)
          </li>
          <li>
            Usage metadata: which providers you selected, the date range of
            your uploaded file, file type, row count, whether you used the
            battery feature
          </li>
        </ul>

        <h2>What we do NOT store</h2>
        <p>
          Your electricity consumption data (the contents of your uploaded file)
          is processed entirely in your browser and is <strong>never sent to or stored on our servers</strong>.
        </p>

        <h2>How long we keep it</h2>
        <p>
          Session and usage metadata is retained for a maximum of 12 months
          and then deleted.
        </p>

        <h2>Your rights</h2>
        <p>
          You may request deletion of any data associated with your session ID
          by contacting us. Your session ID is shown in your browser&apos;s
          local storage under the key <code>session_id</code>.
        </p>

        <h2>Contact</h2>
        <p>For any data-related requests please contact the site owner.</p>
      </div>
    </main>
  );
}
