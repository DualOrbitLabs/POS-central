import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Minus, Plus, ShoppingBasket, Trash2, Wallet } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { PaymentDialog } from '../../components/ui/PaymentDialog.jsx';
import { formatCurrency, posBridge } from '../../services/posBridge.js';

export function CheckoutModule({ onTransactionCreated }) {
  const [reference, setReference] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [itemPrice, setItemPrice] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const total = useMemo(
    () =>
      Math.round(
        cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0) * 100,
      ) / 100,
    [cart],
  );

  const totalUnits = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const canAddItem =
    itemName.trim().length > 0 &&
    (Number(itemQty) || 0) > 0 &&
    (Number(itemPrice) || 0) > 0;

  const handleAddItem = (event) => {
    event.preventDefault();
    if (!canAddItem) return;

    const entry = {
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: itemName.trim(),
      quantity: Number(itemQty),
      unitPrice: Number(itemPrice),
    };

    setCart((prev) => [...prev, entry]);
    setItemName('');
    setItemQty('1');
    setItemPrice('');
  };

  const updateItemQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleConfirmPayment = async ({ paymentMethod, amountReceived }) => {
    const { transaction } = await posBridge.transactions.create({
      reference: reference.trim(),
      items: cart,
      paymentMethod,
      amountReceived,
    });

    setCart([]);
    setReference('');
    onTransactionCreated?.(transaction);
    setFeedback({
      severity: 'success',
      message: `Transacción ${transaction.folio || ''} registrada (${formatCurrency(
        transaction.total,
      )}).`,
    });
  };

  return (
    <Box sx={{ minWidth: 0 }}>
      <PageHeader
        title="Checkout"
        subtitle="Captura de conceptos y registro de cobros vía window.pos.transactions.create."
        secondaryActions={
          cart.length > 0 ? (
            <Button
              variant="outlined"
              size="small"
              onClick={() => setCart([])}
              startIcon={<Trash2 size={15} />}
            >
              Limpiar ticket
            </Button>
          ) : null
        }
        primaryActionLabel={`Cobrar ${cart.length > 0 ? formatCurrency(total) : ''}`.trim()}
        primaryActionIcon={<Wallet size={18} />}
        primaryActionDisabled={cart.length === 0 || total <= 0}
        onPrimaryAction={() => setPaymentOpen(true)}
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
          },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {/* Left: Item & reference capture */}
        <Box
          sx={{
            p: 2.5,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            backgroundColor: 'background.paper',
            minWidth: 0,
          }}
        >
          <Stack spacing={2.5}>
            <Box>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 1 }}
              >
                REFERENCIA DE OPERACIÓN (OPCIONAL)
              </Typography>
              <TextField
                label="Referencia / Cliente / Folio externo"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Ej. Mostrador Caja 1 o #Orden"
                fullWidth
              />
            </Box>

            <Divider />

            <Box component="form" onSubmit={handleAddItem}>
              <Stack spacing={2}>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', fontWeight: 700, display: 'block' }}
                >
                  AGREGAR CONCEPTO AL TICKET
                </Typography>

                <TextField
                  label="Concepto / Producto / Servicio"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Descripción del concepto"
                  required
                  fullWidth
                />

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: 'minmax(0, 1fr)',
                      sm: 'repeat(2, minmax(0, 1fr))',
                    },
                    gap: 1.5,
                  }}
                >
                  <TextField
                    label="Cantidad"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value.replace(/[^0-9.]/g, ''))}
                    required
                    slotProps={{
                      htmlInput: {
                        inputMode: 'decimal',
                        className: 'tabular-nums',
                      },
                    }}
                  />

                  <TextField
                    label="Precio unitario"
                    value={itemPrice}
                    onChange={(e) =>
                      setItemPrice(e.target.value.replace(/[^0-9.]/g, ''))
                    }
                    placeholder="0.00"
                    required
                    slotProps={{
                      htmlInput: {
                        inputMode: 'decimal',
                        className: 'tabular-nums',
                      },
                      input: {
                        startAdornment: <InputAdornment position="start">$</InputAdornment>,
                      },
                    }}
                  />
                </Box>

                <Button
                  type="submit"
                  variant="outlined"
                  disabled={!canAddItem}
                  startIcon={<Plus size={18} />}
                  fullWidth
                >
                  Agregar al ticket
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Box>

        {/* Right: Active ticket summary */}
        <Box
          sx={{
            p: 2.5,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            backgroundColor: 'background.paper',
            minWidth: 0,
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction="row"
              sx={{ alignItems: 'center', justifyContent: 'space-between' }}
            >
              <Typography variant="h3">Ticket actual</Typography>
              <Typography
                variant="caption"
                className="tabular-nums"
                sx={{ color: 'text.secondary', fontWeight: 600 }}
              >
                {totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}
              </Typography>
            </Stack>

            <Divider />

            {cart.length === 0 ? (
              <EmptyState
                icon={ShoppingBasket}
                title="Ticket vacío"
                description="Agrega uno o más conceptos desde el panel de captura para registrar una transacción."
              />
            ) : (
              <Stack divider={<Divider />} spacing={1.5}>
                {cart.map((item) => (
                  <Stack
                    key={item.id}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="body1" noWrap sx={{ fontWeight: 600 }}>
                        {item.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        className="tabular-nums"
                        sx={{ color: 'text.secondary' }}
                      >
                        {formatCurrency(item.unitPrice)} c/u
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                      <IconButton
                        aria-label={`Restar ${item.name}`}
                        size="small"
                        onClick={() => updateItemQty(item.id, -1)}
                      >
                        <Minus size={15} />
                      </IconButton>
                      <Typography
                        variant="body2"
                        className="tabular-nums"
                        sx={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}
                      >
                        {item.quantity}
                      </Typography>
                      <IconButton
                        aria-label={`Sumar ${item.name}`}
                        size="small"
                        onClick={() => updateItemQty(item.id, 1)}
                      >
                        <Plus size={15} />
                      </IconButton>
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{ alignItems: 'center', flexShrink: 0 }}
                    >
                      <Typography
                        variant="body1"
                        className="tabular-nums"
                        sx={{ fontWeight: 700, minWidth: 76, textAlign: 'right' }}
                      >
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </Typography>
                      <IconButton
                        aria-label={`Eliminar ${item.name}`}
                        size="small"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            )}

            <Divider />

            <Stack
              direction="row"
              sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}
            >
              <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Total a cobrar
              </Typography>
              <Typography variant="h1" className="tabular-nums">
                {formatCurrency(total)}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Box>

      <PaymentDialog
        open={paymentOpen}
        total={total}
        itemCount={cart.length}
        reference={reference}
        onClose={() => setPaymentOpen(false)}
        onConfirm={handleConfirmPayment}
      />

      <Snackbar
        open={Boolean(feedback)}
        autoHideDuration={4000}
        onClose={() => setFeedback(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {feedback ? (
          <Alert
            severity={feedback.severity}
            onClose={() => setFeedback(null)}
            variant="filled"
          >
            {feedback.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}
