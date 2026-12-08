import { Box, Chip, Container, Stack, Typography } from '@mui/material';
import { Boxes, RadioTower, ShoppingBasket } from 'lucide-react';

const areas = [
  {
    icon: ShoppingBasket,
    title: 'Checkout',
    description: 'Build the sale flow from reusable product, cart, and payment components.',
  },
  {
    icon: Boxes,
    title: 'Transactions',
    description: 'Add transaction history, receipts, refunds, and register workflows.',
  },
  {
    icon: RadioTower,
    title: 'Server connection',
    description: 'Connect the server adapter and configure reliable offline synchronization.',
  },
];

function App() {
  return (
    <Box className="app-background">
      <Container maxWidth="lg" className="app-container">
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={8}>
          <Typography variant="h6" fontWeight={800} letterSpacing="-0.04em">
            DOL<span className="brand-accent">.</span>POS
          </Typography>
          <Chip label="Framework setup" color="primary" variant="outlined" />
        </Stack>

        <Box className="hero-panel">
          <Typography variant="overline" color="primary.main" fontWeight={700}>
            YOUR POINT-OF-SALE FOUNDATION
          </Typography>
          <Typography variant="h1" mt={1} mb={2}>
            Ready for your POS workflows.
          </Typography>
          <Typography color="text.secondary" maxWidth={640} mb={4}>
            A desktop app structure with a secure Electron boundary, reusable React UI, and
            dedicated places for transactions and server communication.
          </Typography>
        </Box>

        <Box className="area-grid" mt={4}>
          {areas.map(({ icon: Icon, title, description }) => (
            <Box className="area-card" key={title}>
              <Box className="area-icon">
                <Icon size={20} />
              </Box>
              <Typography variant="h6" mt={3} mb={1}>
                {title}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}

export default App;
