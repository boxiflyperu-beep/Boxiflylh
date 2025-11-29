import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search,
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  Package,
  Globe,
  Shield
} from 'lucide-react';
import { MainNavigation } from '@/components/MainNavigation';
import { ChatWidget } from '@/components/ChatWidget';

const Blog = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const featuredPost = {
    title: 'Guía Completa: Cómo Ahorrar 60% en Compras USA',
    excerpt: 'Descubre los secretos mejor guardados para maximizar tu ahorro al comprar en tiendas online de Estados Unidos. Tips, trucos y estrategias comprobadas.',
    image: '🚀',
    category: 'Guías',
    date: '15 Marzo 2024',
    readTime: '8 min',
    author: 'Equipo Boxifly'
  };

  const categories = [
    { name: 'Guías', count: 12, icon: Package },
    { name: 'Logística', count: 8, icon: Globe },
    { name: 'Aduanas', count: 6, icon: Shield },
    { name: 'E-commerce', count: 10, icon: TrendingUp }
  ];

  const recentPosts = [
    {
      title: '10 Tiendas USA que Debes Conocer en 2024',
      excerpt: 'Las mejores tiendas online de USA con envío internacional y precios increíbles.',
      category: 'E-commerce',
      date: '12 Marzo 2024',
      readTime: '5 min',
      icon: '🛍️'
    },
    {
      title: 'Black Friday 2024: Estrategias de Compra',
      excerpt: 'Prepárate para el Black Friday con estas estrategias para aprovechar al máximo las ofertas.',
      category: 'Guías',
      date: '10 Marzo 2024',
      readTime: '6 min',
      icon: '🎯'
    },
    {
      title: 'Productos Prohibidos: Lo que No Puedes Importar',
      excerpt: 'Lista actualizada de productos restringidos y prohibidos por aduanas peruanas.',
      category: 'Aduanas',
      date: '8 Marzo 2024',
      readTime: '4 min',
      icon: '⚠️'
    },
    {
      title: 'Consolidación de Paquetes: Guía Definitiva',
      excerpt: 'Aprende cómo consolidar múltiples compras en un solo envío y ahorra hasta 70%.',
      category: 'Logística',
      date: '5 Marzo 2024',
      readTime: '7 min',
      icon: '📦'
    },
    {
      title: 'Amazon vs eBay: ¿Dónde Comprar?',
      excerpt: 'Comparativa completa entre las dos plataformas más populares de USA.',
      category: 'E-commerce',
      date: '3 Marzo 2024',
      readTime: '5 min',
      icon: '🆚'
    },
    {
      title: 'Tracking Internacional: Cómo Seguir tu Paquete',
      excerpt: 'Guía paso a paso para rastrear tus envíos desde USA hasta tu puerta.',
      category: 'Logística',
      date: '1 Marzo 2024',
      readTime: '4 min',
      icon: '📍'
    }
  ];

  const filteredPosts = searchTerm
    ? recentPosts.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : recentPosts;

  return (
    <>
      <ChatWidget />
      <div className="min-h-screen bg-background">
        <MainNavigation />

        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-navy py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center text-white">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Blog Boxifly
              </h1>
              <p className="text-lg md:text-xl text-white/90 mb-8">
                Guías, tips y noticias sobre importación, logística y compras internacionales
              </p>
              
              {/* Search Bar */}
              <div className="max-w-2xl mx-auto relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Buscar artículos..."
                  className="pl-12 h-14 text-lg bg-white"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-12 bg-white border-b">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((cat, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="gap-2"
                >
                  <cat.icon className="w-4 h-4" />
                  {cat.name}
                  <Badge variant="secondary" className="ml-2">{cat.count}</Badge>
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Post */}
        <section className="py-16 bg-gradient-to-br from-muted/50 to-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <Card className="overflow-hidden hover:shadow-2xl transition-all">
                <div className="md:flex">
                  <div className="md:w-1/3 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center p-12">
                    <div className="text-9xl">{featuredPost.image}</div>
                  </div>
                  <div className="md:w-2/3 p-8 md:p-12">
                    <div className="flex items-center gap-4 mb-4">
                      <Badge>{featuredPost.category}</Badge>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {featuredPost.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {featuredPost.readTime}
                        </span>
                      </div>
                    </div>
                    <h2 className="text-3xl font-bold mb-4">{featuredPost.title}</h2>
                    <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                      {featuredPost.excerpt}
                    </p>
                    <Button size="lg" className="gap-2">
                      Leer Artículo Completo
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Recent Posts Grid */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Artículos Recientes</h2>
              <p className="text-xl text-muted-foreground">
                {searchTerm ? `${filteredPosts.length} resultados encontrados` : 'Últimas publicaciones del blog'}
              </p>
            </div>

            {filteredPosts.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-20" />
                <p className="text-lg text-muted-foreground">
                  No se encontraron artículos con "{searchTerm}"
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                {filteredPosts.map((post, index) => (
                  <Card key={index} className="overflow-hidden hover:shadow-xl transition-all hover:-translate-y-2 group cursor-pointer">
                    <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-12 flex items-center justify-center">
                      <div className="text-6xl">{post.icon}</div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="secondary">{post.category}</Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.readTime}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground mb-4 leading-relaxed">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {post.date}
                        </span>
                        <Button variant="ghost" size="sm" className="gap-2 group-hover:gap-3 transition-all">
                          Leer más
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Newsletter CTA */}
        <section className="py-20 bg-gradient-to-br from-primary to-navy">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center text-white">
              <h2 className="text-4xl font-bold mb-6">
                Suscríbete a nuestro Newsletter
              </h2>
              <p className="text-xl mb-8 text-white/90">
                Recibe tips exclusivos, guías y ofertas especiales directo en tu email
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
                <Input
                  type="email"
                  placeholder="tu@email.com"
                  className="h-14 text-lg bg-white flex-1"
                />
                <Button size="lg" className="bg-white text-primary hover:bg-white/95 h-14 px-8">
                  Suscribirme
                </Button>
              </div>
              <p className="text-sm text-white/70 mt-4">
                No spam. Solo contenido de calidad. Cancela cuando quieras.
              </p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Blog;
