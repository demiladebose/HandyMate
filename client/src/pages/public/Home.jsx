import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const services = [
  {
    name: "Home cleaning",
    description: "A fresh, tidy space without the stress.",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=700&auto=format&fit=crop&q=85",
  },
  {
    name: "Gardening",
    description: "Give your outdoor space some care.",
    image:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&auto=format&fit=crop&q=85",
  },
  {
    name: "Car care",
    description: "Keep your car looking its best.",
    image:
      "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=700&auto=format&fit=crop&q=85",
  },
  {
    name: "Cooking",
    description: "Get an extra hand in the kitchen.",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=700&auto=format&fit=crop&q=85",
  },
];

const steps = [
  {
    number: "01",
    title: "Find the help you need",
    description:
      "Explore available services and discover people who can help with your everyday tasks.",
  },
  {
    number: "02",
    title: "Choose your person",
    description:
      "Compare provider profiles, services, prices and customer reviews.",
  },
  {
    number: "03",
    title: "Make it happen",
    description:
      "Choose a suitable date, share your requirements and book your service.",
  },
];

const Home = () => {
  const { user } = useAuth();

  return (
    <main className="overflow-hidden bg-[#F7F5EF]">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:px-12 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-16">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#9B793A]">
              <span className="h-px w-7 bg-[#D7A542]" />
              Everyday help, made easier
            </span>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-tight text-[#214C3D] sm:text-5xl lg:text-[4.25rem]">
              Life gets busy.
              <span className="mt-2 block font-normal italic text-[#B58B43]">
                Let someone help.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-[#73766D] sm:text-lg">
              From home cleaning to everyday errands, find helpful people who
              make your day a little easier. Or share your skills and earn on
              your own terms.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/services"
                className="inline-flex items-center justify-center rounded-md bg-[#214C3D] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#17392E]"
              >
                Explore services
                <span className="ml-3 text-lg">→</span>
              </Link>

              {!user && (
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-md border border-[#D9D6CC] px-7 py-4 text-sm font-semibold text-[#214C3D] transition hover:border-[#214C3D] hover:bg-white"
                >
                  Become a provider
                </Link>
              )}
            </div>

            <div className="mt-10 flex items-center gap-4 border-t border-[#E5E1D8] pt-6">
              <div className="flex -space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop"
                  alt=""
                  className="h-9 w-9 rounded-full border-2 border-[#F7F5EF] object-cover"
                />
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop"
                  alt=""
                  className="h-9 w-9 rounded-full border-2 border-[#F7F5EF] object-cover"
                />
                <img
                  src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&h=100&fit=crop"
                  alt=""
                  className="h-9 w-9 rounded-full border-2 border-[#F7F5EF] object-cover"
                />
              </div>
              <p className="text-xs leading-5 text-[#73766D]">
                A simpler way to find help
                <span className="block font-semibold text-[#214C3D]">
                  For everyday life
                </span>
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[3px]">
              <img
                src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&auto=format&fit=crop&q=90"
                alt="A professional providing home cleaning services"
                className="h-[380px] w-full object-cover sm:h-[480px] lg:h-[560px]"
              />
            </div>

            <div className="absolute -bottom-5 left-4 max-w-[240px] border border-[#EAE5DA] bg-white p-4 shadow-sm sm:-left-7 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-widest text-[#A17B3D]">
                A little less to worry about
              </p>
              <p className="mt-2 text-lg font-semibold leading-snug text-[#214C3D]">
                Good help makes all the difference.
              </p>
            </div>

            <div className="absolute -right-3 top-8 hidden h-20 w-20 rounded-full border border-[#D7A542]/50 sm:block" />
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
                What can we help with?
              </span>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#214C3D] sm:text-4xl">
                A helping hand for
                <br className="hidden sm:block" /> the everyday.
              </h2>
            </div>

            <Link
              to="/services"
              className="text-sm font-semibold text-[#214C3D] underline decoration-[#D7A542] underline-offset-8 transition hover:text-[#A17B3D]"
            >
              View all services →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <Link to="/services" key={service.name} className="group">
                <div className="overflow-hidden bg-[#F1EFE8]">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-start justify-between gap-3 pt-4">
                  <div>
                    <h3 className="font-semibold text-[#214C3D]">
                      {service.name}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#85867F]">
                      {service.description}
                    </p>
                  </div>
                  <span className="mt-1 text-lg text-[#B58B43] transition group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#EEECE3] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A17B3D]">
              Simple from start to finish
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#214C3D] sm:text-4xl">
              Getting things done shouldn't be complicated.
            </h2>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="border-t border-[#D4D0C5] pt-6">
                <span className="text-sm font-semibold tracking-widest text-[#B58B43]">
                  {step.number}
                </span>
                <h3 className="mt-5 text-xl font-semibold text-[#214C3D]">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-[#74766E]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Provider call to action */}
      {!user && (
        <section className="bg-[#214C3D] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E0BD78]">
                Have a skill to share?
              </span>
              <h2 className="mt-3 text-3xl font-semibold leading-tight text-white sm:text-4xl">
                Your skills could make someone's day easier.
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/70">
                Join HandyMate as a provider, offer services and connect with
                people who need your help.
              </p>
            </div>

            <Link
              to="/register"
              className="inline-flex shrink-0 items-center justify-center self-start rounded-md bg-[#D7A542] px-7 py-4 text-sm font-semibold text-[#292D29] transition hover:bg-[#E5B95F] sm:self-center"
            >
              Get started →
            </Link>
          </div>
        </section>
      )}
    </main>
  );
};

export default Home;
