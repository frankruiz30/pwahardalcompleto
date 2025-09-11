import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import ContactForm from '@/components/ContactForm';
import { 
  Globe, 
  Smartphone, 
  Box, 
  Palette, 
  ArrowRight, 
  Star,
  Users,
  Trophy,
  Shield,
  Quote,
  Package,
  Image as ImageIcon
} from 'lucide-react';

const services = [
  {
    icon: Globe,
    title: "Desarrollo Web",
    description: "Sitios web modernos, responsivos y optimizados para SEO",
    features: ["React & Next.js", "PWA", "E-commerce", "CMS"],
    color: "from-vibrant-blue to-vibrant-purple",
    shadow: "shadow-vibrant-blue"
  },
  {
    icon: Smartphone,
    title: "Aplicaciones Móviles",
    description: "Apps nativas e híbridas para iOS y Android",
    features: ["React Native", "Flutter", "Ionic", "Firebase"],
    color: "from-vibrant-green to-vibrant-cyan",
    shadow: "shadow-vibrant-green"
  },
  {
    icon: Box,
    title: "Simulación 3D",
    description: "Modelado y simulaciones avanzadas en 3D",
    features: ["Unity", "Blender", "WebGL", "AR/VR"],
    color: "from-vibrant-purple to-vibrant-pink",
    shadow: "shadow-vibrant-purple"
  },
  {
    icon: Palette,
    title: "Diseño 3D",
    description: "Diseño y renderizado profesional de modelos 3D",
    features: ["3ds Max", "Maya", "Cinema 4D", "Rendering"],
    color: "from-vibrant-orange to-accent",
    shadow: "shadow-vibrant-orange"
  }
];

const stats = [
  { icon: Users, value: "500+", label: "Clientes Satisfechos" },
  { icon: Trophy, value: "98%", label: "Satisfacción" },
  { icon: Star, value: "24/7", label: "Soporte" },
  { icon: Shield, value: "4.9★", label: "Calificación" }
];

interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
  project_name?: string;
}

interface DatabaseService {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  category: string | null;
  image_url: string | null;
  is_active: boolean;
}

export default function LandingPage() {
  const [currentService, setCurrentService] = useState(0);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(true);
  const [databaseServices, setDatabaseServices] = useState<DatabaseService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentService((prev) => (prev + 1) % services.length);
    }, 4000);
    
    fetchTestimonials();
    fetchDatabaseServices();
    
    return () => clearInterval(interval);
  }, []);

  const fetchDatabaseServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) throw error;
      setDatabaseServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setServicesLoading(false);
    }
  };

  const fetchTestimonials = async () => {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .select(`
          comment,
          rating,
          projects(name),
          profiles!client_id(first_name, last_name, avatar_url)
        `)
        .eq('is_public', true)
        .not('comment', 'is', null)
        .order('rating', { ascending: false })
        .limit(6);

      if (error) throw error;

      const formattedTestimonials: Testimonial[] = (data || []).map((item: any) => ({
        name: item.profiles ? `${item.profiles.first_name || ''} ${item.profiles.last_name || ''}`.trim() || 'Cliente' : 'Cliente',
        role: item.projects?.name ? 'Cliente' : 'Cliente General',
        avatar: item.profiles?.avatar_url || "/placeholder.svg",
        rating: item.rating || 5,
        text: item.comment,
        project_name: item.projects?.name
      }));

      // Add fallback testimonials if no real ones exist
      if (formattedTestimonials.length === 0) {
        const fallbackTestimonials: Testimonial[] = [
          {
            name: "María Pérez",
            role: "Profesora",
            avatar: "/placeholder.svg",
            rating: 5,
            text: "La plataforma web que desarrollaron para nuestra empresa superó todas nuestras expectativas. El diseño es moderno, funcional y realmente ayudó a aumentar nuestras ventas online."
          },
          {
            name: "Carlos Rodriguez",
            role: "Empresario",
            avatar: "/placeholder.svg",
            rating: 5,
            text: "El equipo de HARDAL transformó nuestra idea en una aplicación móvil increíble. La experiencia de usuario es excepcional y el rendimiento es impecable."
          },
          {
            name: "Ana García",
            role: "Diseñadora",
            avatar: "/placeholder.svg",
            rating: 5,
            text: "Excelente servicio de diseño 3D. Los renders quedaron perfectos y el tiempo de entrega fue increíble. Definitivamente recomendado."
          }
        ];
        setTestimonials(fallbackTestimonials);
      } else {
        setTestimonials(formattedTestimonials);
      }
    } catch (error) {
      console.error('Error fetching testimonials:', error);
      // Set fallback testimonials on error
      setTestimonials([
        {
          name: "María Pérez",
          role: "Profesora",
          avatar: "/placeholder.svg",
          rating: 5,
          text: "La plataforma web que desarrollaron para nuestra empresa superó todas nuestras expectativas. El diseño es moderno, funcional y realmente ayudó a aumentar nuestras ventas online."
        },
        {
          name: "Carlos Rodriguez",
          role: "Empresario", 
          avatar: "/placeholder.svg",
          rating: 5,
          text: "El equipo de HARDAL transformó nuestra idea en una aplicación móvil increíble. La experiencia de usuario es excepcional y el rendimiento es impecable."
        }
      ]);
    } finally {
      setTestimonialsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-2">
            <img 
              src="/lovable-uploads/78fcb3b3-d429-4ac0-9dfa-ed5e91ed430b.png" 
              alt="HARDAL S.A." 
              className="h-8 w-auto object-contain"
            />
            <span className="text-2xl font-bold bg-gradient-to-r from-vibrant-blue to-vibrant-purple bg-clip-text text-transparent">HARDAL S.A.</span>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#services" className="text-sm font-medium hover:text-vibrant-blue transition-all duration-300 hover:scale-105">Servicios</a>
            <a href="#testimonials" className="text-sm font-medium hover:text-vibrant-purple transition-all duration-300 hover:scale-105">Testimonios</a>
            <a href="#contact" className="text-sm font-medium hover:text-vibrant-orange transition-all duration-300 hover:scale-105">Contacto</a>
          </nav>

          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <Button asChild variant="ghost" className="hover:bg-vibrant-blue/10">
              <Link to="/auth">Iniciar Sesión</Link>
            </Button>
            <Button asChild className="bg-gradient-to-r from-vibrant-blue to-vibrant-purple hover:from-vibrant-purple hover:to-vibrant-pink transition-all duration-300 animate-gradient-shift" style={{backgroundSize: '200% 200%'}}>
              <Link to="/auth">Comenzar</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(var(--vibrant-blue)/0.3),transparent_50%)] animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--vibrant-purple)/0.3),transparent_50%)] animate-pulse" style={{animationDelay: '1s'}} />
        
        <div className="container relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="text-left animate-fade-in">
              <Badge className="mb-6 bg-gradient-to-r from-vibrant-blue to-vibrant-purple text-white border-none px-4 py-2">
                ⭐ Soluciones Digitales de Calidad
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white leading-tight">
                Bienvenido a
                <br />
                <span className="bg-gradient-to-r from-vibrant-blue to-vibrant-purple bg-clip-text text-transparent">
                  HARDAL S.A.
                </span>
              </h1>
              <p className="text-xl text-slate-300 mb-8 max-w-xl">
                La solución digital para optimizar tus proyectos. Accede a nuestros servicios de alta calidad y disfruta de una experiencia personalizada. Regístrate o inicia sesión para explorar todo lo que tenemos para ti.
              </p>
              
              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-vibrant-blue mb-1">500+</div>
                  <div className="text-sm text-slate-400">Proyectos</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-vibrant-purple mb-1">98%</div>
                  <div className="text-sm text-slate-400">Satisfacción</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-vibrant-green mb-1">24/7</div>
                  <div className="text-sm text-slate-400">Soporte</div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" asChild className="bg-gradient-to-r from-vibrant-blue to-vibrant-purple hover:from-vibrant-purple hover:to-vibrant-pink text-white">
                  <Link to="/auth">
                    Explorar Servicios
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white transition-all duration-300">
                  Ver Demo
                </Button>
              </div>

              {/* Customer satisfaction */}
              <div className="flex items-center gap-4 mt-8">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-vibrant-blue to-vibrant-purple text-white flex items-center justify-center text-sm font-bold">1</div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-vibrant-purple to-vibrant-pink text-white flex items-center justify-center text-sm font-bold">2</div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-vibrant-green to-vibrant-cyan text-white flex items-center justify-center text-sm font-bold">3</div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-vibrant-orange to-accent text-white flex items-center justify-center text-sm font-bold">4</div>
                </div>
                <div>
                  <div className="flex text-vibrant-orange mb-1">
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                  <div className="text-sm text-slate-400">Más de 1000 clientes satisfechos</div>
                </div>
              </div>
            </div>

            {/* Right Column - Services Preview */}
            <div className="animate-fade-in" style={{animationDelay: '0.3s'}}>
              <div className="relative">
                {/* Online indicator */}
                <div className="absolute top-4 right-4 z-10 bg-vibrant-green/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-2">
                  <div className="w-2 h-2 bg-vibrant-green rounded-full animate-pulse"></div>
                  <span className="text-sm text-vibrant-green font-medium">En línea</span>
                </div>

                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 hover:shadow-2xl transition-all duration-500">
                  <CardHeader className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-vibrant-blue to-vibrant-purple flex items-center justify-center">
                      <Box className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-xl text-white mb-2">Servicios Profesionales</CardTitle>
                    <CardDescription className="text-slate-300">
                      Visualización de nuestros proyectos y soluciones digitales de alta calidad
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="text-center p-4 rounded-lg bg-slate-700/50">
                        <Users className="h-6 w-6 text-vibrant-blue mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">50+</div>
                        <div className="text-xs text-slate-400">Especialistas</div>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-slate-700/50">
                        <Trophy className="h-6 w-6 text-vibrant-purple mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">15+</div>
                        <div className="text-xs text-slate-400">Años Exp.</div>
                      </div>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-slate-700/50">
                      <div className="text-2xl font-bold text-vibrant-orange mb-1">4.9★</div>
                      <div className="text-xs text-slate-400">Calificación</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gradient-to-br from-muted/30 to-background">
        <div className="container">
          <div className="text-center mb-16 animate-fade-in">
            <Badge className="mb-4 bg-gradient-to-r from-vibrant-green to-vibrant-cyan text-white border-none">
              ⭐ Servicios Profesionales
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-vibrant-purple to-vibrant-pink bg-clip-text text-transparent">
              Nuestros servicios más <span className="text-vibrant-pink">populares</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Descubre lo que otros clientes están contratando y por qué los recomiendan. Calidad garantizada y resultados excepcionales con tecnología de última generación.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <Card 
                key={index} 
                className={`group hover:shadow-2xl transition-all duration-500 cursor-pointer animate-fade-in hover:scale-105 relative overflow-hidden ${
                  currentService === index ? 'ring-2 ring-vibrant-blue scale-105' : ''
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
                onMouseEnter={() => setCurrentService(index)}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                <CardHeader className="relative">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 animate-float`} style={{animationDelay: `${index * 0.5}s`}}>
                    <service.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-xl group-hover:text-vibrant-blue transition-colors">{service.title}</CardTitle>
                  <CardDescription className="group-hover:text-foreground transition-colors">{service.description}</CardDescription>
                </CardHeader>
                <CardContent className="relative">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {service.features.map((feature, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs hover:bg-vibrant-blue hover:text-white transition-colors">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-vibrant-orange text-vibrant-orange" />
                      ))}
                    </div>
                    <span>En stock</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-vibrant-blue via-vibrant-purple to-vibrant-pink">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-scale-in text-white" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center animate-bounce-gentle">
                  <stat.icon className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold mb-2 animate-pulse-glow">{stat.value}</div>
                <div className="text-sm opacity-90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Database Services Section */}
      <section className="py-20 bg-gradient-to-br from-background to-muted/30">
        <div className="container">
          <div className="text-center mb-16 animate-fade-in">
            <Badge className="mb-4 bg-gradient-to-r from-vibrant-orange to-vibrant-pink text-white border-none">
              🚀 Servicios Actuales
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-vibrant-blue to-vibrant-purple bg-clip-text text-transparent">
              Nuestros Servicios <span className="text-vibrant-orange">Disponibles</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Explora nuestros servicios actuales con precios transparentes y calidad garantizada
            </p>
          </div>

          {servicesLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, index) => (
                <Card key={index} className="animate-pulse">
                  <CardHeader>
                    <div className="w-full h-48 bg-muted rounded-lg mb-4"></div>
                    <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-full"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                    <div className="h-8 bg-muted rounded w-1/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : databaseServices.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {databaseServices.map((service, index) => (
                <Card 
                  key={service.id} 
                  className="group hover:shadow-2xl transition-all duration-500 cursor-pointer animate-fade-in hover:scale-105 relative overflow-hidden"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-vibrant-blue/10 to-vibrant-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <CardHeader className="relative p-0">
                    {/* Service Image */}
                    <div className="w-full h-48 overflow-hidden rounded-t-lg">
                      {service.image_url ? (
                        <img
                          src={service.image_url}
                          alt={service.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-vibrant-blue to-vibrant-purple flex items-center justify-center">
                          <Package className="h-12 w-12 text-white" />
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {service.category || 'Servicio'}
                        </Badge>
                        <Badge variant="outline" className="text-xs text-vibrant-green">
                          Disponible
                        </Badge>
                      </div>
                      
                      <CardTitle className="text-xl group-hover:text-vibrant-blue transition-colors mb-2">
                        {service.name}
                      </CardTitle>
                      
                      <CardDescription className="group-hover:text-foreground transition-colors line-clamp-2">
                        {service.description || 'Servicio profesional de alta calidad'}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="relative p-6 pt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-vibrant-orange text-vibrant-orange" />
                        ))}
                      </div>
                      
                      {service.price && (
                        <div className="text-right">
                          <div className="text-2xl font-bold text-vibrant-blue">
                            ${service.price.toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Precio base
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <Button 
                      className="w-full mt-4 bg-gradient-to-r from-vibrant-blue to-vibrant-purple hover:from-vibrant-purple hover:to-vibrant-pink transition-all duration-300"
                      asChild
                    >
                      <Link to="/auth">
                        Solicitar Cotización
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No hay servicios disponibles</h3>
              <p className="text-muted-foreground">
                Próximamente agregaremos nuevos servicios para ti
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-gradient-to-br from-background to-muted/30">
        <div className="container">
          <div className="text-center mb-16 animate-fade-in">
            <Badge className="mb-4 bg-gradient-to-r from-vibrant-pink to-vibrant-purple text-white border-none">
              💬 Testimonios
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-vibrant-orange to-vibrant-pink bg-clip-text text-transparent">
              Lo que dicen nuestros clientes
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Experiencias reales de clientes satisfechos que han confiado en nuestros servicios
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonialsLoading ? (
              // Loading skeletons
              [...Array(3)].map((_, index) => (
                <Card key={index} className="animate-pulse">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 bg-muted rounded-full"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded w-24"></div>
                        <div className="h-3 bg-muted rounded w-16"></div>
                        <div className="flex space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-4 w-4 bg-muted rounded"></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-muted rounded"></div>
                      <div className="h-3 bg-muted rounded"></div>
                      <div className="h-3 bg-muted rounded w-3/4"></div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              testimonials.map((testimonial, index) => (
              <Card key={index} className="relative overflow-hidden hover:shadow-2xl transition-all duration-500 animate-fade-in group p-6" style={{ animationDelay: `${index * 0.2}s` }}>
                <div className="absolute inset-0 bg-gradient-to-br from-vibrant-pink/10 to-vibrant-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Rating stars at the top */}
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-vibrant-orange text-vibrant-orange" />
                  ))}
                </div>
                
                {/* Testimonial text */}
                <div className="mb-6">
                  <p className="text-muted-foreground leading-relaxed text-base">{testimonial.text}</p>
                </div>
                
                {/* Client info at the bottom */}
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 ring-2 ring-vibrant-blue/20">
                    <AvatarImage 
                      src={testimonial.avatar} 
                      alt={testimonial.name}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-gradient-to-br from-vibrant-blue to-vibrant-purple text-white text-sm">
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-sm">{testimonial.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.project_name ? `${testimonial.role} - ${testimonial.project_name}` : testimonial.role}
                    </div>
                  </div>
                </div>
                
                <Quote className="absolute top-4 right-4 h-6 w-6 text-vibrant-purple/20" />
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <ContactForm />

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <img 
                  src="/lovable-uploads/78fcb3b3-d429-4ac0-9dfa-ed5e91ed430b.png" 
                  alt="HARDAL S.A." 
                  className="h-8 w-auto object-contain"
                />
                <span className="text-xl font-bold">HARDAL S.A.</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Transformando ideas en realidad digital desde 2020.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Servicios</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Desarrollo Web</li>
                <li>Apps Móviles</li>
                <li>Simulación 3D</li>
                <li>Diseño 3D</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Empresa</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Nosotros</li>
                <li>Portfolio</li>
                <li>Blog</li>
                <li>Carreras</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Contacto</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>info@hardal.com</li>
                <li>+1 (555) 123-4567</li>
                <li>Soporte 24/7</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t pt-8 mt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 HARDAL S.A. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}