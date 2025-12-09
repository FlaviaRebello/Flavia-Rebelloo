using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Configurar banco de dados SQLite
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=flavia_rebello.db"));

// Adicionar CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// ====== ADICIONAR SWAGGER ======
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "API Consumo de Água - Flávia Rebello",
        Version = "v1",
        Description = "Sistema de Controle de Consumo de Água - .NET 8 Minimal API",
        Contact = new OpenApiContact
        {
            Name = "Flávia Rebello"
        }
    });
});

var app = builder.Build();

// ====== HABILITAR SWAGGER ======
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "API Consumo Água v1");
    c.RoutePrefix = string.Empty; // Swagger na raiz (http://localhost:5000/)
});

app.UseCors("AllowAll");

// Criar banco automaticamente
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// ===== ENDPOINTS =====

// POST - Cadastrar
app.MapPost("/api/consumo/cadastrar", async (AppDbContext db, RegistroConsumoDto dto) =>
{
    var registro = new RegistroConsumoAgua
    {
        Nome = dto.Nome,
        Peso = dto.Peso,
        ConsumoIdeal = dto.Peso * 35,
        CriadoEm = DateTime.Now
    };
    
    registro.Classificacao = ObterClassificacao(registro.ConsumoIdeal);
    
    db.Registros.Add(registro);
    await db.SaveChangesAsync();
    
    return Results.Created($"/api/consumo/{registro.Id}", registro);
})
.WithName("CadastrarConsumo")
.WithTags("Consumo de Água")
.Produces<RegistroConsumoAgua>(201);

// GET - Listar todos
app.MapGet("/api/consumo/listar", async (AppDbContext db) =>
{
    var registros = await db.Registros
        .OrderBy(r => r.CriadoEm)
        .ToListAsync();
    return Results.Ok(registros);
})
.WithName("ListarConsumos")
.WithTags("Consumo de Água")
.Produces<List<RegistroConsumoAgua>>(200);

// GET - Listar por status
app.MapGet("/api/consumo/listarporstatus/{classificacao}", async (AppDbContext db, string classificacao) =>
{
    var registros = await db.Registros
        .Where(r => r.Classificacao.ToLower() == classificacao.ToLower())
        .ToListAsync();
    return Results.Ok(registros);
})
.WithName("ListarPorClassificacao")
.WithTags("Consumo de Água")
.Produces<List<RegistroConsumoAgua>>(200);

// PUT - Alterar
app.MapPut("/api/consumo/alterar/{id}", async (AppDbContext db, int id, RegistroConsumoDto dto) =>
{
    var registro = await db.Registros.FindAsync(id);
    
    if (registro == null)
        return Results.NotFound(new { mensagem = "Registro não encontrado" });
    
    registro.Peso = dto.Peso;
    registro.ConsumoIdeal = dto.Peso * 35;
    registro.Classificacao = ObterClassificacao(registro.ConsumoIdeal);
    
    await db.SaveChangesAsync();
    
    return Results.Ok(registro);
})
.WithName("AlterarConsumo")
.WithTags("Consumo de Água")
.Produces<RegistroConsumoAgua>(200)
.Produces(404);

app.Run();

string ObterClassificacao(int consumoIdeal)
{
    if (consumoIdeal < 1500) return "Baixo";
    if (consumoIdeal <= 2500) return "Adequado";
    if (consumoIdeal <= 3500) return "Alto";
    return "Muito Alto";
}

// ===== MODELS =====
public class RegistroConsumoAgua
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int Peso { get; set; }
    public int ConsumoIdeal { get; set; }
    public string Classificacao { get; set; } = string.Empty;
    public DateTime CriadoEm { get; set; }
}

public class RegistroConsumoDto
{
    public string Nome { get; set; } = string.Empty;
    public int Peso { get; set; }
}

// ===== DATABASE CONTEXT =====
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    
    public DbSet<RegistroConsumoAgua> Registros { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<RegistroConsumoAgua>(entity =>
        {
            entity.ToTable("RegistrosConsumoAgua");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Nome).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Peso).IsRequired();
            entity.Property(e => e.ConsumoIdeal).IsRequired();
            entity.Property(e => e.Classificacao).IsRequired().HasMaxLength(50);
            entity.Property(e => e.CriadoEm).IsRequired();
        });
    }
}   