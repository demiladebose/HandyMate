import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const Home = () => {
  const { user } = useAuth();

  return (
    <div>
      <section className="bg-brand px-4 py-20 text-center text-white">
        <h1 className="text-4xl font-bold md:text-5xl">
          A helping hand, whenever you need one.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-white/80">
          Find reliable people to help with everyday tasks, or offer your skills
          and earn.
        </p>
        {!user && (
          <div className="mt-8 flex justify-center gap-3">
            <Link
              to="/register"
              className="rounded-lg bg-accent px-6 py-3 font-semibold text-gray-900"
            >
              Get started
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-white/60 px-6 py-3 font-semibold"
            >
              Log in
            </Link>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-8 text-center text-2xl font-bold text-brand">
          How HandyMate works
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ["1. Find a service", "Browse categories and providers near you."],
            ["2. Choose a provider", "Check profiles, prices and reviews."],
            ["3. Book the task", "Pick a date, share details and confirm."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-brand">{title}</h3>
              <p className="mt-2 text-sm text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
