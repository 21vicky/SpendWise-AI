type WelcomeProps = {
  name: string;
};

export default function Welcome({ name }: WelcomeProps) {
  return (
    <div>
      <h2>Welcome back, {name}! 👋</h2>
      <p>Here's your financial overview. </p>
    </div>
  );
}