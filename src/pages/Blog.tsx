import { useState } from 'react';
import { MainNavigation } from '@/components/MainNavigation';
import { ChatWidget } from '@/components/ChatWidget';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Calendar, Clock, ArrowRight } from 'lucide-react';

const Blog = () => {
  const [selectedPost, setSelectedPost] = useState<typeof recentPosts[0] | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const featuredPost = {
    id: 1,
    title: 'Guía Completa 2024: Cómo Importar Productos desde USA a Perú',
    description: 'Todo lo que necesitas saber sobre importación, aduanas, impuestos y envíos internacionales.',
    category: 'Guías',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800',
    date: '10 Marzo 2024',
    readTime: '15 min'
  };

  const categories = ['Todos', 'Guías', 'Noticias', 'Tips', 'E-commerce'];

  const recentPosts = [
    {
      id: 2,
      title: 'Cómo calcular aranceles e impuestos aduaneros',
      category: 'Guías',
      date: '8 Marzo 2024',
      readTime: '10 min',
      description: 'Una guía completa sobre cómo calcular aranceles, impuestos y costos de envío para tus compras internacionales desde Estados Unidos.',
      fullContent: `
        <h2>Entendiendo los costos de importación</h2>
        <p>Cuando realizas compras internacionales desde Estados Unidos a Perú, es fundamental comprender todos los costos involucrados para evitar sorpresas. En esta guía completa te explicamos cada componente.</p>
        
        <h3>1. Valor CIF (Cost, Insurance and Freight)</h3>
        <p>El valor CIF es la base para calcular los impuestos aduaneros. Se compone de:</p>
        <ul>
          <li>Valor del producto (según factura)</li>
          <li>Costo de transporte internacional</li>
          <li>Seguro de transporte</li>
        </ul>
        
        <h3>2. Umbral de $200 USD</h3>
        <p>Si tu valor CIF es menor a $200 USD, solo pagas el costo de envío y manejo aduanal. No se aplican impuestos adicionales.</p>
        
        <h3>3. Impuestos cuando CIF > $200</h3>
        <p>Si superas los $200 USD, debes pagar:</p>
        <ul>
          <li>Ad Valorem (4%): Arancel sobre el valor CIF</li>
          <li>IGV Aduanero (16%): Impuesto General a las Ventas</li>
          <li>IPM (2%): Impuesto de Promoción Municipal</li>
        </ul>
        
        <h3>Ejemplo Práctico</h3>
        <p>Producto: $180 | Envío: $30 | CIF: $210</p>
        <p>Ad Valorem: $210 × 4% = $8.40</p>
        <p>Base imponible IGV: $210 + $8.40 = $218.40</p>
        <p>IGV (16%): $218.40 × 16% = $34.94</p>
        <p>IPM (2%): $218.40 × 2% = $4.37</p>
        <p><strong>Total impuestos: $47.71</strong></p>
      `
    },
    {
      id: 3,
      title: 'Top 10 tiendas de tecnología en Estados Unidos',
      category: 'Tips',
      date: '5 Marzo 2024',
      readTime: '8 min',
      description: 'Descubre las mejores tiendas de tecnología en Estados Unidos y aprovecha precios exclusivos en gadgets, electrónica y más.',
      fullContent: `
        <h2>Las mejores tiendas de tecnología en USA</h2>
        <p>Estados Unidos es el paraíso de la tecnología con precios hasta 60% más baratos que en Perú. Aquí te mostramos dónde comprar.</p>
        
        <h3>Best Buy - El gigante de la electrónica</h3>
        <p>Best Buy ofrece la mayor variedad de productos electrónicos: laptops, tablets, smartphones, cámaras, audio, gaming y smart home. Sus ofertas de Black Friday son legendarias.</p>
        
        <h3>Amazon - Todo en un solo lugar</h3>
        <p>Amazon tiene la mayor selección de productos tech con precios competitivos. Amazon Prime ofrece envíos rápidos a tu casillero Boxifly en Miami.</p>
        
        <h3>B&H Photo Video - Para profesionales</h3>
        <p>Especializada en cámaras, lentes, equipos de audio profesional y video. Precios competitivos y atención experta.</p>
        
        <h3>Newegg - Componentes de computadora</h3>
        <p>La mejor opción para armar tu PC gaming. Procesadores, tarjetas gráficas, memorias RAM, SSDs y más.</p>
        
        <h3>Apple Store - Productos Apple oficiales</h3>
        <p>Compra iPhones, MacBooks, iPads y accesorios Apple con garantía oficial y precios de lanzamiento.</p>
        
        <h3>Consejos para comprar tech desde USA</h3>
        <ul>
          <li>Verifica la compatibilidad de voltaje (110V vs 220V)</li>
          <li>Confirma que incluya garantía internacional</li>
          <li>Compara precios entre tiendas con CamelCamelCamel</li>
          <li>Aprovecha eventos como Black Friday y Cyber Monday</li>
        </ul>
      `
    },
    {
      id: 4,
      title: 'Black Friday 2024: Estrategias para maximizar tus compras',
      category: 'E-commerce',
      date: '1 Marzo 2024',
      readTime: '12 min',
      description: 'Prepárate para la mayor temporada de descuentos del año con esta guía completa de estrategias y tips de compra.',
      fullContent: `
        <h2>Black Friday 2024: Guía definitiva</h2>
        <p>El Black Friday es el mejor momento del año para comprar en USA. Te mostramos cómo aprovechar al máximo esta temporada.</p>
        
        <h3>Fechas importantes</h3>
        <ul>
          <li>Black Friday: Viernes después de Thanksgiving (29 de noviembre 2024)</li>
          <li>Cyber Monday: Lunes siguiente (2 de diciembre 2024)</li>
          <li>Pre-Black Friday: Toda la semana anterior</li>
        </ul>
        
        <h3>Estrategia de compra</h3>
        <p><strong>1. Planificación anticipada:</strong></p>
        <ul>
          <li>Crea una lista de productos que necesitas</li>
          <li>Registra tu casillero Boxifly con anticipación</li>
          <li>Configura alertas de precio en CamelCamelCamel</li>
          <li>Suscríbete a newsletters de tus tiendas favoritas</li>
        </ul>
        
        <p><strong>2. Durante el evento:</strong></p>
        <ul>
          <li>Compra en las primeras horas para mejor stock</li>
          <li>Usa múltiples pestañas del navegador</li>
          <li>Ten tus datos de pago listos</li>
          <li>Consolida envíos para ahorrar en shipping</li>
        </ul>
        
        <h3>Mejores categorías en oferta</h3>
        <ul>
          <li>Electrónica: Descuentos de hasta 70%</li>
          <li>Ropa y zapatos: 40-60% de descuento</li>
          <li>Hogar y decoración: 50-70% off</li>
          <li>Belleza y cuidado personal: 30-50%</li>
        </ul>
        
        <h3>Tiendas imperdibles</h3>
        <p>Amazon, Best Buy, Walmart, Target, Macy's, Nike, Apple, Nordstrom</p>
      `
    },
  ];

  const filteredPosts = recentPosts.filter(post =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedPost) {
    return (
      <>
        <ChatWidget />
        <div className="min-h-screen bg-background">
          <MainNavigation />
          
          <div className="container mx-auto px-4 py-12 max-w-4xl">
            <Button
              variant="ghost"
              onClick={() => setSelectedPost(null)}
              className="mb-6"
            >
              ← Volver al Blog
            </Button>
            
            <article className="prose prose-lg max-w-none">
              <div className="mb-8">
                <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
                  {selectedPost.category}
                </span>
                <h1 className="text-4xl font-bold mb-4">{selectedPost.title}</h1>
                <div className="flex items-center gap-4 text-muted-foreground">
                  <span>{selectedPost.date}</span>
                  <span>•</span>
                  <span>{selectedPost.readTime}</span>
                </div>
              </div>
              
              <div 
                className="article-content"
                dangerouslySetInnerHTML={{ __html: selectedPost.fullContent || selectedPost.description }}
              />
            </article>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <ChatWidget />
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-secondary/5">
        <MainNavigation />
        
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-background py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Blog Boxifly
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Guías, tips y las últimas noticias sobre compras internacionales y logística
              </p>
              
              {/* Search Bar */}
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Buscar artículos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-14 text-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Category Buttons */}
        <section className="py-8 border-b">
          <div className="container mx-auto px-4">
            <div className="flex gap-2 justify-center flex-wrap">
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant="outline"
                  className="px-4 py-2 cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  {category}
                </Badge>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Post */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Destacado</h2>
              <Card className="overflow-hidden hover:shadow-2xl transition-all cursor-pointer group">
                <div className="grid md:grid-cols-2 gap-0">
                  <div className="relative h-64 md:h-auto">
                    <img
                      src={featuredPost.image}
                      alt={featuredPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <CardContent className="p-8 flex flex-col justify-center">
                    <Badge className="w-fit mb-4">{featuredPost.category}</Badge>
                    <h3 className="text-3xl font-bold mb-4 group-hover:text-primary transition-colors">
                      {featuredPost.title}
                    </h3>
                    <p className="text-muted-foreground mb-6 line-clamp-3">
                      {featuredPost.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {featuredPost.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {featuredPost.readTime}
                      </span>
                    </div>
                    <Button className="w-fit gap-2">
                      Leer más
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Recent Posts */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Artículos Recientes</h2>
              
              {filteredPosts.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredPosts.map((post) => (
                    <Card 
                      key={post.id} 
                      className="overflow-hidden hover:shadow-xl transition-all hover:-translate-y-2 cursor-pointer group"
                      onClick={() => setSelectedPost(post)}
                    >
                      <CardHeader className="p-6 pb-4">
                        <Badge className="w-fit mb-3">{post.category}</Badge>
                        <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-6 pb-6">
                        <p className="text-muted-foreground mb-4 line-clamp-3">
                          {post.description}
                        </p>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {post.date}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {post.readTime}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <p className="text-xl text-muted-foreground">
                    No se encontraron artículos que coincidan con tu búsqueda
                  </p>
                </Card>
              )}
            </div>
          </div>
        </section>

        {/* Newsletter Subscription */}
        <section className="py-20 bg-gradient-to-br from-primary to-navy">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center text-white">
              <h2 className="text-4xl font-bold mb-4">
                Suscríbete a nuestro newsletter
              </h2>
              <p className="text-xl text-white/90 mb-8">
                Recibe las últimas guías, tips y ofertas exclusivas directo en tu correo
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Tu email"
                  className="flex-1 bg-white text-foreground"
                />
                <Button size="lg" variant="secondary">
                  Suscribirse
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Blog;
