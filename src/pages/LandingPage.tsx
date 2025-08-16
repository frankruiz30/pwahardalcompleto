import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Link } from 'react-router-dom';
import { 
  Globe, 
  Smartphone, 
  Box, 
  Palette, 
  ArrowRight, 
  Star,
  Users,
  Trophy,
  Shield
} from 'lucide-react';

const services = [
  {
    icon: Globe,
    title: "Desarrollo Web",
    description: "Sitios web modernos, responsivos y optimizados para SEO",
    features: ["React & Next.js", "PWA", "E-commerce", "CMS"],
    color: "bg-gradient-to-br from-blue-500 to-purple-600"
  },
  {
    icon: Smartphone,
    title: "Aplicaciones Móviles",
    description: "Apps nativas e híbridas para iOS y Android",
    features: ["React Native", "Flutter", "Ionic", "Firebase"],
    color: "bg-gradient-to-br from-green-500 to-blue-500"
  },
  {
    icon: Box,
    title: "Simulación 3D",
    description: "Modelado y simulaciones avanzadas en 3D",
    features: ["Unity", "Blender", "WebGL", "AR/VR"],
    color: "bg-gradient-to-br from-purple-500 to-pink-500"
  },
  {
    icon: Palette,
    title: "Diseño 3D",
    description: "Diseño y renderizado profesional de modelos 3D",
    features: ["3ds Max", "Maya", "Cinema 4D", "Rendering"],
    color: "bg-gradient-to-br from-orange-500 to-red-500"
  }
];

const stats = [
  { icon: Users, value: "100+", label: "Clientes Satisfechos" },
  { icon: Trophy, value: "200+", label: "Proyectos Completados" },
  { icon: Star, value: "5.0", label: "Calificación Promedio" },
  { icon: Shield, value: "24/7", label: "Soporte Técnico" }
];

export default function LandingPage() {
  const [currentService, setCurrentService] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentService((prev) => (prev + 1) % services.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <span className="text-2xl font-bold">HARDAL</span>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#services" className="text-sm font-medium hover:text-primary transition-colors">Servicios</a>
            <a href="#about" className="text-sm font-medium hover:text-primary transition-colors">Nosotros</a>
            <a href="#contact" className="text-sm font-medium hover:text-primary transition-colors">Contacto</a>
          </nav>

          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <Button asChild variant="ghost">
              <Link to="/auth">Iniciar Sesión</Link>
            </Button>
            <Button asChild>
              <Link to="/auth">Comenzar</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <Badge variant="secondary" className="mb-4 animate-bounce-gentle">
              🚀 Innovación Tecnológica
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Transformamos Ideas en
              <br />
              Realidad Digital
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Especialistas en desarrollo web, aplicaciones móviles, simulación y diseño 3D. 
              Creamos soluciones tecnológicas que impulsan tu negocio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="animate-scale-in">
                <Link to="/auth">
                  Comenzar Proyecto
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline">
                Ver Portfolio
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Nuestros Servicios</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Ofrecemos soluciones completas para llevar tu negocio al siguiente nivel
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <Card 
                key={index} 
                className={`group hover:shadow-lg transition-all duration-300 cursor-pointer animate-fade-in ${
                  currentService === index ? 'ring-2 ring-primary scale-105' : ''
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
                onMouseEnter={() => setCurrentService(index)}
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <service.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-xl">{service.title}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {service.features.map((feature, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-scale-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="text-3xl font-bold mb-2">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary via-secondary to-accent">
        <div className="container text-center">
          <div className="max-w-3xl mx-auto text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              ¿Listo para comenzar tu proyecto?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Únete a más de 100 empresas que han confiado en nosotros para transformar sus ideas en soluciones digitales exitosas.
            </p>
            <Button size="lg" variant="secondary" asChild className="animate-bounce-gentle">
              <Link to="/auth">
                Comenzar Ahora
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <span className="text-white font-bold text-lg">H</span>
                </div>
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