import {
  ArrowDown,
  ArrowRight,
  Check,
  Clock3,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Product,
  ProductCategory,
  products,
  whatsappDisplayNumber,
  whatsappNumber,
} from '@/data/menu';

type CategoryFilter = 'Todos' | ProductCategory;
type OrderMode = 'balcao' | 'delivery';
type CartItem = { productId: string; quantity: number };

type OrderForm = {
  name: string;
  phone: string;
  neighborhood: string;
  street: string;
  address: string;
  reference: string;
  maps: string;
  notes: string;
};

const initialOrderForm: OrderForm = {
  name: '',
  phone: '',
  neighborhood: '',
  street: '',
  address: '',
  reference: '',
  maps: '',
  notes: '',
};

const loadCart = (): CartItem[] => {
  try {
    const savedCart = window.localStorage.getItem('flavour-cart');
    if (!savedCart) return [];
    const parsedCart: unknown = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart)) return [];
    return parsedCart.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).productId === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0,
    );
  } catch {
    return [];
  }
};

const formatPrice = (price: number): string =>
  `${new Intl.NumberFormat('pt-AO').format(price)} Kz`;

function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Todos');
  const [cartItems, setCartItems] = useState<CartItem[]>(loadCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [orderMode, setOrderMode] = useState<OrderMode>('balcao');
  const [orderForm, setOrderForm] = useState<OrderForm>(initialOrderForm);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    window.localStorage.setItem('flavour-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    const hasOpenLayer = isCartOpen || isOrderOpen;
    document.body.style.overflow = hasOpenLayer ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen, isOrderOpen]);

  const visibleProducts = useMemo(
    () =>
      activeCategory === 'Todos'
        ? products
        : products.filter((product) => product.category === activeCategory),
    [activeCategory],
  );

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  const cartDetails = useMemo(
    () =>
      cartItems
        .map((item) => {
          const product = products.find(({ id }) => id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter(
          (item): item is CartItem & { product: Product } => item !== null,
        ),
    [cartItems],
  );

  const pricedTotal = useMemo(
    () =>
      cartDetails.reduce(
        (total, item) =>
          total + (item.product.price ?? 0) * item.quantity,
        0,
      ),
    [cartDetails],
  );

  const hasPendingPrice = cartDetails.some((item) => item.product.price === null);

  const addToCart = (productId: string) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.productId === productId);
      if (existingItem) {
        return currentItems.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...currentItems, { productId, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCartItems((currentItems) =>
      quantity <= 0
        ? currentItems.filter((item) => item.productId !== productId)
        : currentItems.map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          ),
    );
  };

  const setOrderField = (field: keyof OrderForm, value: string) => {
    setOrderForm((currentForm) => ({ ...currentForm, [field]: value }));
    setErrors((currentErrors) => currentErrors.filter((error) => error !== field));
  };

  const openOrder = () => {
    setIsCartOpen(false);
    setIsOrderOpen(true);
    setErrors([]);
  };

  const validateOrder = (): string[] => {
    const requiredFields: Array<keyof OrderForm> =
      orderMode === 'balcao'
        ? ['name', 'phone']
        : ['name', 'phone', 'neighborhood', 'street', 'address', 'reference'];
    return requiredFields.filter((field) => !orderForm[field].trim());
  };

  const handleOrderSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missingFields = validateOrder();
    if (missingFields.length > 0) {
      setErrors(missingFields);
      return;
    }

    const orderLines = cartDetails
      .map(({ product, quantity }) => {
        const price = product.price === null ? 'Preço em atualização' : formatPrice(product.price * quantity);
        return `${quantity} × ${product.name} — ${price}`;
      })
      .join('\n');
    const deliveryDetails =
      orderMode === 'delivery'
        ? `\n\nDADOS DE ENTREGA:\nBairro: ${orderForm.neighborhood}\nZona ou rua: ${orderForm.street}\nMorada: ${orderForm.address}\nPonto de referência: ${orderForm.reference}${orderForm.maps.trim() ? `\nLocalização Google Maps: ${orderForm.maps}` : ''}`
        : '';
    const notes = orderForm.notes.trim() ? `\n\nOBSERVAÇÕES:\n${orderForm.notes}` : '';
    const total = hasPendingPrice ? `${formatPrice(pricedTotal)} + itens a confirmar` : formatPrice(pricedTotal);
    const message = `NOVO PEDIDO — FLAVOUR\n\nModalidade: ${orderMode === 'balcao' ? 'Balcão' : 'Delivery'}\nNome: ${orderForm.name}\nTelefone: ${orderForm.phone}\n\nPEDIDO:\n${orderLines}\n\nTotal dos produtos: ${total}${deliveryDetails}${notes}\n\nO cliente irá confirmar o envio pelo WhatsApp.`;

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const scrollToMenu = () => {
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Flavour - início">
          <img src="/logotipo_hamburgueria.jpg" alt="Flavour" />
        </a>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <a href="#inicio">Início</a>
          <a href="#menu">Menu</a>
          <a href="#a-casa">A casa</a>
        </nav>
        <button className="header-cart" type="button" onClick={() => setIsCartOpen(true)}>
          <ShoppingBag size={16} strokeWidth={1.8} />
          <span>Carrinho</span>
          <strong>{cartCount}</strong>
        </button>
      </header>

      <main>
        <section className="hero-section" id="inicio" aria-label="O sabor além da carne">
          <img className="hero-image" src="/tela_1_hamburgueria.jpg" alt="Hambúrgueres Flavour" />
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="eyebrow">Talatona · Luanda</span>
            <h1>O sabor além<br /><em>da carne.</em></h1>
            <p>Hambúrgueres irresistíveis, feitos para transformar qualquer momento numa experiência Flavour.</p>
            <button className="gold-button hero-button" type="button" onClick={scrollToMenu}>
              Ver menu <ArrowRight size={18} />
            </button>
          </div>
          <div className="hero-footer-note">
            <span><MapPin size={15} /> Talatona, Luanda</span>
            <span><Clock3 size={15} /> Pedidos pelo WhatsApp</span>
          </div>
        </section>

        <section className="signature-section" id="a-casa">
          <div>
            <span className="eyebrow">A nossa assinatura</span>
            <h2>Feito com atitude.<br /><em>Servido com sabor.</em></h2>
          </div>
          <p className="signature-copy">Na Flavour, cada mordida tem personalidade.<br />Escolha o seu favorito, monte o seu pedido e deixe o resto connosco.</p>
        </section>

        <section className="menu-section" id="menu">
          <div className="menu-heading">
            <div>
              <span className="eyebrow">Explore o menu</span>
              <h2>Escolha o seu <em>momento.</em></h2>
            </div>
            <div className="category-tabs" role="tablist" aria-label="Categorias do menu">
              {(['Todos', 'Hambúrgueres', 'Fahitas', 'Combos'] as CategoryFilter[]).map((category) => (
                <button
                  className={activeCategory === category ? 'category-tab active' : 'category-tab'}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  key={category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category === 'Todos' ? 'A casa toda' : category === 'Hambúrgueres' ? 'Feitos para marcar' : 'Sabor para partilhar'}
                  <strong>{category}</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className={product.image ? 'product-photo' : 'product-photo product-photo-empty'}>
                  {product.image ? (
                    <img
                      className={`product-photo-image photo-${product.photoPosition ?? 'left'}`}
                      src={product.image}
                      alt={product.name}
                    />
                  ) : (
                    <div className="empty-photo-mark"><Utensils size={34} /><span>Flavour<br />original</span></div>
                  )}
                  {product.featured && <span className="featured-badge">Favorito da casa</span>}
                </div>
                <div className="product-body">
                  <div className="product-topline">
                    <span className="product-category">{product.category}</span>
                    <span className={product.price === null ? 'product-price pending' : 'product-price'}>
                      {product.price === null ? <>Preço em<br />atualização</> : formatPrice(product.price)}
                    </span>
                  </div>
                  <h3>{product.name}</h3>
                  <ul className="ingredients">
                    {product.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}
                  </ul>
                  <div className="product-action-row">
                    <span className="price-caption">{product.price === null ? 'Preço em atualização' : 'Preço oficial'}</span>
                    <button className="add-button" type="button" onClick={() => addToCart(product.id)}>
                      <Plus size={16} /> Adicionar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="catalog-note">
            <span>ψ</span>
            <p>O catálogo será atualizado com a tabela oficial de preços e os restantes materiais originais da casa.</p>
          </div>
        </section>

        <section className="steps-section" aria-label="Como pedir">
          {[
            ['01', 'Escolha o', 'seu favorito'],
            ['02', 'Monte o', 'seu pedido'],
            ['03', 'Receba pelo', 'WhatsApp'],
          ].map(([number, firstLine, secondLine]) => (
            <div className="step" key={number}>
              <strong>{number}</strong>
              <span>{firstLine}<br />{secondLine}</span>
            </div>
          ))}
        </section>
      </main>

      <footer className="site-footer">
        <img src="/logotipo_hamburgueria.jpg" alt="Flavour" />
        <span>O sabor além da carne</span>
        <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">{whatsappDisplayNumber}</a>
      </footer>

      <div className="bottom-cart-bar">
        <div className="bottom-cart-copy">
          <img src="/logotipo_hamburgueria.jpg" alt="Flavour" />
          <span>Pedidos simples. Sabor memorável.</span>
        </div>
        <button type="button" onClick={() => setIsCartOpen(true)}>
          <ShoppingBag size={17} /> Ver carrinho <strong>{cartCount}</strong>
        </button>
      </div>

      {isCartOpen && (
        <div className="layer-backdrop" onMouseDown={() => setIsCartOpen(false)}>
          <aside className="side-panel" onMouseDown={(event) => event.stopPropagation()} aria-label="Carrinho">
            <div className="panel-header">
              <div><span className="eyebrow">O seu pedido</span><h2>Carrinho</h2></div>
              <button className="icon-button" type="button" onClick={() => setIsCartOpen(false)} aria-label="Fechar carrinho"><X /></button>
            </div>
            {cartDetails.length === 0 ? (
              <div className="empty-cart"><ShoppingBag size={32} /><h3>O carrinho está vazio</h3><p>Escolha o seu favorito e monte um pedido à sua medida.</p><button type="button" onClick={() => { setIsCartOpen(false); scrollToMenu(); }}>Explorar menu <ArrowDown size={16} /></button></div>
            ) : (
              <>
                <div className="cart-list">
                  {cartDetails.map(({ product, quantity }) => (
                    <div className="cart-item" key={product.id}>
                      <div className="cart-item-info"><span>{product.category}</span><h3>{product.name}</h3><strong>{product.price === null ? 'Preço em atualização' : formatPrice(product.price * quantity)}</strong></div>
                      <div className="quantity-control"><button type="button" onClick={() => updateQuantity(product.id, quantity - 1)} aria-label={`Remover uma unidade de ${product.name}`}><Minus size={14} /></button><span>{quantity}</span><button type="button" onClick={() => updateQuantity(product.id, quantity + 1)} aria-label={`Adicionar uma unidade de ${product.name}`}><Plus size={14} /></button></div>
                      <button className="remove-item" type="button" onClick={() => updateQuantity(product.id, 0)} aria-label={`Remover ${product.name}`}><Trash2 size={15} /></button>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Total dos produtos</span><strong>{hasPendingPrice ? `${formatPrice(pricedTotal)} + a confirmar` : formatPrice(pricedTotal)}</strong></div>
                  {hasPendingPrice && <p>Alguns preços serão confirmados pelo WhatsApp.</p>}
                </div>
                <button className="gold-button checkout-button" type="button" onClick={openOrder}>Finalizar pedido <ArrowRight size={17} /></button>
              </>
            )}
          </aside>
        </div>
      )}

      {isOrderOpen && (
        <div className="layer-backdrop order-backdrop" onMouseDown={() => setIsOrderOpen(false)}>
          <section className="order-modal" onMouseDown={(event) => event.stopPropagation()} aria-label="Finalizar pedido">
            <div className="panel-header">
              <div><span className="eyebrow">Último passo</span><h2>Como deseja pedir?</h2></div>
              <button className="icon-button" type="button" onClick={() => setIsOrderOpen(false)} aria-label="Fechar formulário"><X /></button>
            </div>
            <div className="order-modes">
              <button className={orderMode === 'balcao' ? 'order-mode active' : 'order-mode'} type="button" onClick={() => { setOrderMode('balcao'); setErrors([]); }}><span>01</span><strong>Pedido ao balcão</strong><small>Levante o seu pedido na Flavour</small>{orderMode === 'balcao' && <Check size={17} />}</button>
              <button className={orderMode === 'delivery' ? 'order-mode active' : 'order-mode'} type="button" onClick={() => { setOrderMode('delivery'); setErrors([]); }}><span>02</span><strong>Entrega / delivery</strong><small>Receba onde estiver</small>{orderMode === 'delivery' && <Check size={17} />}</button>
            </div>
            <form className="order-form" onSubmit={handleOrderSubmit} noValidate>
              <div className="form-grid">
                <label className="field field-wide">Nome {orderMode === 'delivery' ? 'completo' : 'do cliente'}<input value={orderForm.name} onChange={(event: ChangeEvent<HTMLInputElement>) => setOrderField('name', event.target.value)} placeholder="Como devemos chamar?" aria-invalid={errors.includes('name')} /></label>
                <label className="field">Número de telefone<input value={orderForm.phone} onChange={(event: ChangeEvent<HTMLInputElement>) => setOrderField('phone', event.target.value)} placeholder="9xx xxx xxx" aria-invalid={errors.includes('phone')} /></label>
                {orderMode === 'delivery' && <>
                  <label className="field">Bairro<input value={orderForm.neighborhood} onChange={(event: ChangeEvent<HTMLInputElement>) => setOrderField('neighborhood', event.target.value)} placeholder="Ex.: Talatona" aria-invalid={errors.includes('neighborhood')} /></label>
                  <label className="field">Zona ou rua<input value={orderForm.street} onChange={(event: ChangeEvent<HTMLInputElement>) => setOrderField('street', event.target.value)} placeholder="Zona ou rua" aria-invalid={errors.includes('street')} /></label>
                  <label className="field field-wide">Morada de entrega<input value={orderForm.address} onChange={(event: ChangeEvent<HTMLInputElement>) => setOrderField('address', event.target.value)} placeholder="Número da casa, edifício, porta..." aria-invalid={errors.includes('address')} /></label>
                  <label className="field field-wide">Ponto de referência<input value={orderForm.reference} onChange={(event: ChangeEvent<HTMLInputElement>) => setOrderField('reference', event.target.value)} placeholder="Um ponto fácil de encontrar" aria-invalid={errors.includes('reference')} /></label>
                  <label className="field field-wide">Localização do Google Maps <span>(opcional)</span><input value={orderForm.maps} onChange={(event: ChangeEvent<HTMLInputElement>) => setOrderField('maps', event.target.value)} placeholder="Cole aqui o link da localização" /></label>
                </>}
                <label className="field field-wide">Observações adicionais <span>(opcional)</span><textarea value={orderForm.notes} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setOrderField('notes', event.target.value)} placeholder="Algum detalhe para o seu pedido?" rows={3} /></label>
              </div>
              {orderMode === 'delivery' && <p className="delivery-disclaimer"><MapPin size={16} /> O custo da entrega será confirmado pelo WhatsApp. Não incluímos nenhuma taxa automaticamente.</p>}
              {errors.length > 0 && <p className="form-error">Preencha os campos obrigatórios para continuar.</p>}
              <button className="gold-button submit-order" type="submit">{orderMode === 'balcao' ? 'Enviar pedido ao balcão' : 'Solicitar entrega'} <ArrowRight size={17} /></button>
              <p className="whatsapp-hint">O WhatsApp abrirá com o seu pedido preenchido. Confirme o envio na conversa.</p>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
