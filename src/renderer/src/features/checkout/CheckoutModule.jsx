import { useMemo, useState } from 'react';
import { Box, Divider, IconButton, Stack, TextField, Typography } from '@mui/material';
import { Plus, ShoppingBasket, Trash2, Wallet } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import {
  ConfirmDialog,
  EmptyState,
  FeedbackSnackbar,
  KeyValueRow,
  MoneyInput,
  PaymentDialog,
  PosButton,
  PosSection,
  QuantityStepper,
} from '../../components/ui/index.js';
import { SX_PRESETS } from '../../design-system/index.js';
import { formatCurrency, posBridge } from '../../services/posBridge.js';

export function CheckoutModule({ onTransactionCreated }) {
  const [reference, setReference] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [itemPrice, setItemPrice] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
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

  const setItemQuantity = (id, nextQty) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: nextQty } : item))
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
            <PosButton
              intent="secondary"
              size="small"
              onClick={() => setClearConfirmOpen(true)}
              startIcon={<Trash2 size={15} />}
            >
              Limpiar ticket
            </PosButton>
          ) : null
        }
        primaryActionLabel={`Cobrar ${cart.length > 0 ? formatCurrency(total) : ''}`.trim()}
        primaryActionIcon={<Wallet size={18} />}
        primaryActionDisabled={cart.length === 0 || total <= 0}
        onPrimaryAction={() => setPaymentOpen(true)}
      />

      <Box sx={SX_PRESETS.gridSplitCheckout}>
        {/* Left: Item & reference capture */}
        <PosSection title="Referencia y captura de conceptos">
          <Stack spacing={2.5}>
            <TextField
              label="Referencia / Cliente / Folio externo (opcional)"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Ej. Mostrador Caja 1 o #Orden"
              fullWidth
            />

            <Divider />

            <Box component="form" onSubmit={handleAddItem}>
              <Stack spacing={2}>
                <TextField
                  label="Concepto / Producto / Servicio"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Descripción del concepto"
                  required
                  fullWidth
                />

                <Box sx={SX_PRESETS.gridTwoCol}>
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

                  <MoneyInput
                    label="Precio unitario"
                    value={itemPrice}
                    onChange={setItemPrice}
                    required
                  />
                </Box>

                <PosButton
                  type="submit"
                  intent="secondary"
                  disabled={!canAddItem}
                  startIcon={<Plus size={18} />}
                  fullWidth
                >
                  Agregar al ticket
                </PosButton>
              </Stack>
            </Box>
          </Stack>
        </PosSection>

        {/* Right: Active ticket summary */}
        <PosSection
          title="Ticket actual"
          action={
            <Typography
              variant="caption"
              className="tabular-nums"
              sx={{ color: 'text.secondary', fontWeight: 600 }}
            >
              {totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}
            </Typography>
          }
        >
          <Stack spacing={2}>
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
                    sx={SX_PRESETS.rowBetween}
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

                    <QuantityStepper
                      value={item.quantity}
                      min={0}
                      label={item.name}
                      onChange={(nextQty) => setItemQuantity(item.id, nextQty)}
                    />

                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{ ...SX_PRESETS.rowCenter, flexShrink: 0 }}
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

            <KeyValueRow label="Total a cobrar" value={formatCurrency(total)} strong />
          </Stack>
        </PosSection>
      </Box>

      <PaymentDialog
        open={paymentOpen}
        total={total}
        itemCount={cart.length}
        reference={reference}
        onClose={() => setPaymentOpen(false)}
        onConfirm={handleConfirmPayment}
      />

      <ConfirmDialog
        open={clearConfirmOpen}
        title="¿Limpiar ticket actual?"
        description="Se eliminarán todos los conceptos capturados en esta venta en curso."
        confirmLabel="Sí, limpiar"
        intent="danger"
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={() => {
          setCart([]);
          setClearConfirmOpen(false);
        }}
      />

      <FeedbackSnackbar feedback={feedback} onClose={() => setFeedback(null)} />
    </Box>
  );
}
