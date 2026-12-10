# Builds and runs the API (StudentManagement.Web). Build context: the repository root.

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Restore first, so Docker can cache the packages when only code changes.
COPY global.json ./
COPY StudentManagement.Domain/StudentManagement.Domain.csproj StudentManagement.Domain/
COPY StudentManagement.Application/StudentManagement.Application.csproj StudentManagement.Application/
COPY StudentManagement.Infrastructure/StudentManagement.Infrastructure.csproj StudentManagement.Infrastructure/
COPY StudentManagement.Web/StudentManagement.Web.csproj StudentManagement.Web/
RUN dotnet restore StudentManagement.Web/StudentManagement.Web.csproj

COPY . .
RUN dotnet publish StudentManagement.Web/StudentManagement.Web.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "StudentManagement.Web.dll"]
